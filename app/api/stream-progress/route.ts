import { NextRequest } from "next/server";
import { subscribeToEvents, type BuildEvent } from "@/lib/agent-generator";
import { getBuild, getBuildSteps } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const buildId = req.nextUrl.searchParams.get("agentId");

  if (!buildId) {
    return new Response("Missing agentId parameter", { status: 400 });
  }

  // Verify build exists
  const build = getBuild(buildId);
  if (!build) {
    return new Response("Build not found", { status: 404 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Replay existing logs (supports reconnect)
      const existingSteps = getBuildSteps(buildId);
      for (const step of existingSteps) {
        if (step.logs.length > 0) {
          // Send step status
          const statusEvent: BuildEvent = {
            buildId,
            step: step.step_key,
            status: step.status === "complete" ? "complete" : step.status === "error" ? "error" : "active",
            timestamp: Date.now(),
          };
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(statusEvent)}\n\n`)
          );

          // Replay last N logs
          const replayLogs = step.logs.slice(-200);
          for (const log of replayLogs) {
            const logEvent: BuildEvent = {
              buildId,
              step: step.step_key,
              status: log.status as "active" | "complete",
              log: log.text,
              timestamp: log.timestamp,
            };
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(logEvent)}\n\n`)
            );
          }
        }
      }

      // If build is already complete, send final event and close
      if (build.status === "complete" || build.status === "error") {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              buildId,
              step: "deployment",
              status: build.status === "complete" ? "complete" : "error",
              log: build.status === "complete" ? "Build complete!" : "Build failed",
              timestamp: Date.now(),
              done: true,
            })}\n\n`
          )
        );
        controller.close();
        return;
      }

      // Subscribe to live events
      const unsubscribe = subscribeToEvents(buildId, (event) => {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
          );

          // Check if this is the final event
          if (event.step === "deployment" && event.status === "complete") {
            setTimeout(() => {
              try {
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ ...event, done: true })}\n\n`
                  )
                );
                controller.close();
              } catch {
                // Stream may already be closed
              }
            }, 500);
          }
        } catch {
          unsubscribe();
        }
      });

      // Heartbeat to keep connection alive
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": heartbeat\n\n"));
        } catch {
          clearInterval(heartbeat);
          unsubscribe();
        }
      }, 15000);

      // Cleanup on abort
      req.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
