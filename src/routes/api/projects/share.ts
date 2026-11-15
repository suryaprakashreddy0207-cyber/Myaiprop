import { createFileRoute } from "@tanstack/react-router";
import fs from "node:fs";
import { getAdminFirestore } from "@/lib/firebase-admin.server";
import { sendProjectSharedEmailToInbox } from "@/lib/email-otp.server";

type ShareRecord = {
  id: string;
  projectId: string;
  recipientEmail: string;
  senderUid: string;
  senderName: string;
  senderEmail: string;
  sharedAt: string;
  projectSnapshot: {
    id: string;
    userId: string;
    title: string;
    description?: string;
    instructions?: string;
    address?: string;
    category?: string;
    sharedWith: string[];
    isShared: boolean;
    sources?: any[];
    createdAt: string;
    updatedAt: string;
    ownerName?: string;
    ownerEmail?: string;
    sharedByUid?: string;
    sharedByName?: string;
    sharedByEmail?: string;
  };
};

const SHARES_FILE = "/tmp/myaipro_shared_projects.json";

function readSharesMap(): Record<string, ShareRecord> {
  try {
    if (fs.existsSync(SHARES_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(SHARES_FILE, "utf8"));
      if (parsed && typeof parsed === "object") return parsed as Record<string, ShareRecord>;
    }
  } catch {
    // ignore
  }
  return {};
}

function writeSharesMap(map: Record<string, ShareRecord>): void {
  try {
    fs.writeFileSync(SHARES_FILE, JSON.stringify(map), "utf8");
  } catch {
    // ignore
  }
}

export const Route = createFileRoute("/api/projects/share")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as {
            action?: "share" | "list_for_user" | "delete_project";
            recipientEmail?: string;
            sender?: { uid?: string; name?: string; email?: string };
            project?: ShareRecord["projectSnapshot"];
            projectId?: string;
            userEmail?: string;
            origin?: string;
          };

          const action = body.action || "share";
          const adminDb = getAdminFirestore();

          if (action === "share") {
            const recipientEmail = (body.recipientEmail || "").trim().toLowerCase();
            if (!recipientEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
              return new Response(
                JSON.stringify({ success: false, error: "Please enter a valid recipient email." }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }

            if (!body.project?.id || !body.project?.title) {
              return new Response(
                JSON.stringify({ success: false, error: "Project details are required." }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }

            const senderEmail = (body.sender?.email || "user@myaipro.app").trim().toLowerCase();
            const senderName =
              (body.sender?.name || "").trim() ||
              senderEmail.split("@")[0] ||
              "My AI Pro User";
            const senderUid = (body.sender?.uid || body.project.userId || "").trim();
            const sharedAt = new Date().toISOString();
            const shareId = `${body.project.id}__${recipientEmail.replace(/[^a-z0-9]/g, "_")}`;

            const updatedSnapshot: ShareRecord["projectSnapshot"] = {
              ...body.project,
              isShared: true,
              sharedWith: Array.from(
                new Set([...(body.project.sharedWith || []).map((e) => e.toLowerCase()), recipientEmail]),
              ),
              ownerName: body.project.ownerName || senderName,
              ownerEmail: body.project.ownerEmail || senderEmail,
              sharedByUid: senderUid,
              sharedByName: senderName,
              sharedByEmail: senderEmail,
            };

            const record: ShareRecord = {
              id: shareId,
              projectId: body.project.id,
              recipientEmail,
              senderUid,
              senderName,
              senderEmail,
              sharedAt,
              projectSnapshot: updatedSnapshot,
            };

            const diskMap = readSharesMap();
            diskMap[shareId] = record;
            writeSharesMap(diskMap);

            if (adminDb) {
              await adminDb
                .collection("projects")
                .doc(body.project.id)
                .set(updatedSnapshot, { merge: true })
                .catch(() => {});
              await adminDb
                .collection("project_shares")
                .doc(shareId)
                .set(record, { merge: true })
                .catch(() => {});
            }

            const origin =
              (body.origin || "").replace(/\/+$/, "") || new URL(request.url).origin;
            const projectUrl = `${origin}/projects/${encodeURIComponent(body.project.id)}`;

            const emailRes = await sendProjectSharedEmailToInbox({
              toEmail: recipientEmail,
              projectTitle: body.project.title,
              projectDescription: body.project.description,
              senderName,
              senderEmail,
              projectUrl,
            });

            return new Response(
              JSON.stringify({
                success: true,
                emailSent: emailRes.sent,
                emailProvider: emailRes.provider,
                emailError: emailRes.sent ? undefined : emailRes.error,
                shareRecord: record,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          if (action === "list_for_user") {
            const targetEmail = (body.userEmail || "").trim().toLowerCase();
            if (!targetEmail) {
              return new Response(JSON.stringify({ success: true, shares: [] }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
              });
            }

            const diskMap = readSharesMap();
            const resultsMap = new Map<string, ShareRecord["projectSnapshot"]>();

            for (const rec of Object.values(diskMap)) {
              if (rec.recipientEmail.toLowerCase() === targetEmail) {
                resultsMap.set(rec.projectId, {
                  ...rec.projectSnapshot,
                  isShared: true,
                  sharedByName: rec.senderName,
                  sharedByEmail: rec.senderEmail,
                  sharedByUid: rec.senderUid,
                });
              }
            }

            if (adminDb) {
              try {
                const snap = await adminDb
                  .collection("project_shares")
                  .where("recipientEmail", "==", targetEmail)
                  .get();
                snap.forEach((docSnap) => {
                  const rec = docSnap.data() as ShareRecord;
                  if (rec?.projectSnapshot) {
                    resultsMap.set(rec.projectId, {
                      ...rec.projectSnapshot,
                      isShared: true,
                      sharedByName: rec.senderName,
                      sharedByEmail: rec.senderEmail,
                      sharedByUid: rec.senderUid,
                    });
                  }
                });
              } catch {
                // fallback to disk shares
              }
            }

            return new Response(
              JSON.stringify({ success: true, projects: Array.from(resultsMap.values()) }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          if (action === "delete_project") {
            const projectId = (body.projectId || "").trim();
            if (projectId) {
              const diskMap = readSharesMap();
              for (const [k, rec] of Object.entries(diskMap)) {
                if (rec.projectId === projectId) {
                  delete diskMap[k];
                }
              }
              writeSharesMap(diskMap);

              if (adminDb) {
                await adminDb.collection("projects").doc(projectId).delete().catch(() => {});
                try {
                  const snap = await adminDb
                    .collection("project_shares")
                    .where("projectId", "==", projectId)
                    .get();
                  await Promise.all(snap.docs.map((d) => d.ref.delete().catch(() => {})));
                } catch {
                  // ignore
                }
              }
            }

            return new Response(JSON.stringify({ success: true }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            });
          }

          return new Response(JSON.stringify({ success: false, error: "Unsupported action." }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Share action failed.";
          return new Response(JSON.stringify({ success: false, error: message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
