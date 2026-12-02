import { createFileRoute } from "@tanstack/react-router";
import fs from "node:fs";
import path from "node:path";
import { getAdminFirestore } from "@/lib/firebase-admin.server";
import { sendProjectSharedEmailToInbox } from "@/lib/email-otp.server";
import { withBasePath } from "@/lib/base-path";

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
const WORKSPACE_SHARES_FILE = path.join(process.cwd(), ".data", "shared_projects.json");
const PROJECT_MESSAGES_FILE = "/tmp/myaipro_project_messages.json";
const WORKSPACE_PROJECT_MESSAGES_FILE = path.join(process.cwd(), ".data", "project_messages.json");

type StoredProjectMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
  senderName?: string;
  senderEmail?: string;
  senderId?: string;
  senderAvatar?: string;
};

function readSharesMap(): Record<string, ShareRecord> {
  const merged: Record<string, ShareRecord> = {};
  for (const file of [SHARES_FILE, WORKSPACE_SHARES_FILE]) {
    try {
      if (fs.existsSync(file)) {
        const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
        if (parsed && typeof parsed === "object") {
          Object.assign(merged, parsed as Record<string, ShareRecord>);
        }
      }
    } catch {
      // ignore
    }
  }
  return merged;
}

function writeSharesMap(map: Record<string, ShareRecord>): void {
  const serialized = JSON.stringify(map);
  try {
    fs.writeFileSync(SHARES_FILE, serialized, "utf8");
  } catch {
    // ignore
  }
  try {
    const dir = path.dirname(WORKSPACE_SHARES_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(WORKSPACE_SHARES_FILE, serialized, "utf8");
  } catch {
    // ignore
  }
}

function readProjectMessagesMap(): Record<string, StoredProjectMessage[]> {
  const merged: Record<string, StoredProjectMessage[]> = {};
  for (const file of [PROJECT_MESSAGES_FILE, WORKSPACE_PROJECT_MESSAGES_FILE]) {
    try {
      if (fs.existsSync(file)) {
        const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
        if (parsed && typeof parsed === "object") {
          Object.assign(merged, parsed as Record<string, StoredProjectMessage[]>);
        }
      }
    } catch {
      // ignore
    }
  }
  return merged;
}

function writeProjectMessagesMap(map: Record<string, StoredProjectMessage[]>): void {
  const serialized = JSON.stringify(map);
  try {
    fs.writeFileSync(PROJECT_MESSAGES_FILE, serialized, "utf8");
  } catch {
    // ignore
  }
  try {
    const dir = path.dirname(WORKSPACE_PROJECT_MESSAGES_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(WORKSPACE_PROJECT_MESSAGES_FILE, serialized, "utf8");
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
            action?:
              | "share"
              | "enable_link"
              | "list_for_user"
              | "get_project"
              | "update_project"
              | "delete_project"
              | "add_message"
              | "list_messages";
            recipientEmail?: string;
            sender?: { uid?: string; name?: string; email?: string };
            project?: ShareRecord["projectSnapshot"];
            projectId?: string;
            message?: StoredProjectMessage;
            updates?: Partial<ShareRecord["projectSnapshot"]>;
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
            const projectUrl = `${origin}${withBasePath(`/shared/${encodeURIComponent(body.project.id)}`)}`;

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
                projectUrl,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          if (action === "enable_link") {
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
            const linkShareId = `${body.project.id}__link`;

            const updatedSnapshot: ShareRecord["projectSnapshot"] = {
              ...body.project,
              isShared: true,
              sharedWith: Array.isArray(body.project.sharedWith) ? body.project.sharedWith : [],
              ownerName: body.project.ownerName || senderName,
              ownerEmail: body.project.ownerEmail || senderEmail,
              sharedByUid: senderUid,
              sharedByName: senderName,
              sharedByEmail: senderEmail,
            };

            const record: ShareRecord = {
              id: linkShareId,
              projectId: body.project.id,
              recipientEmail: "*",
              senderUid,
              senderName,
              senderEmail,
              sharedAt,
              projectSnapshot: updatedSnapshot,
            };

            const diskMap = readSharesMap();
            diskMap[linkShareId] = record;
            writeSharesMap(diskMap);

            if (adminDb) {
              await adminDb
                .collection("projects")
                .doc(body.project.id)
                .set(updatedSnapshot, { merge: true })
                .catch(() => {});
              await adminDb
                .collection("project_shares")
                .doc(linkShareId)
                .set(record, { merge: true })
                .catch(() => {});
            }

            const origin =
              (body.origin || "").replace(/\/+$/, "") || new URL(request.url).origin;
            const projectUrl = `${origin}${withBasePath(`/shared/${encodeURIComponent(body.project.id)}`)}`;

            return new Response(
              JSON.stringify({ success: true, projectUrl, shareRecord: record }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          if (action === "list_for_user") {
            const targetEmail = (body.userEmail || "").trim().toLowerCase();
            if (!targetEmail) {
              return new Response(JSON.stringify({ success: true, projects: [] }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
              });
            }

            const diskMap = readSharesMap();
            const resultsMap = new Map<string, ShareRecord["projectSnapshot"]>();

            for (const rec of Object.values(diskMap)) {
              const recEmail = (rec.recipientEmail || "").toLowerCase();
              const listedInSnapshot = Array.isArray(rec.projectSnapshot?.sharedWith)
                ? rec.projectSnapshot.sharedWith.some((e) => e.toLowerCase() === targetEmail)
                : false;
              if (recEmail === targetEmail || listedInSnapshot) {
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

              try {
                const directProjSnap = await adminDb
                  .collection("projects")
                  .where("sharedWith", "array-contains", targetEmail)
                  .get();
                directProjSnap.forEach((docSnap) => {
                  const data = docSnap.data() as ShareRecord["projectSnapshot"];
                  if (data) {
                    resultsMap.set(docSnap.id, {
                      ...data,
                      id: docSnap.id,
                      isShared: true,
                    });
                  }
                });
              } catch {
                // ignore
              }
            }

            return new Response(
              JSON.stringify({ success: true, projects: Array.from(resultsMap.values()) }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          if (action === "get_project") {
            const projectId = (body.projectId || "").trim();
            if (!projectId) {
              return new Response(
                JSON.stringify({ success: false, error: "projectId is required" }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }

            const diskMap = readSharesMap();
            let foundProject: ShareRecord["projectSnapshot"] | null = null;
            for (const rec of Object.values(diskMap)) {
              if (rec.projectId === projectId && rec.projectSnapshot) {
                foundProject = {
                  ...rec.projectSnapshot,
                  isShared: true,
                  sharedByName: rec.senderName,
                  sharedByEmail: rec.senderEmail,
                  sharedByUid: rec.senderUid,
                };
                if (rec.id.endsWith("__link")) break;
              }
            }

            if (!foundProject && adminDb) {
              try {
                const pDoc = await adminDb.collection("projects").doc(projectId).get();
                if (pDoc.exists) {
                  foundProject = pDoc.data() as ShareRecord["projectSnapshot"];
                } else {
                  const shareSnap = await adminDb
                    .collection("project_shares")
                    .where("projectId", "==", projectId)
                    .limit(1)
                    .get();
                  if (!shareSnap.empty) {
                    const rec = shareSnap.docs[0].data() as ShareRecord;
                    if (rec?.projectSnapshot) foundProject = rec.projectSnapshot;
                  }
                }
              } catch {
                // ignore
              }
            }

            return new Response(
              JSON.stringify({ success: Boolean(foundProject), project: foundProject }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          if (action === "update_project") {
            const projectId = (body.projectId || body.project?.id || "").trim();
            if (projectId) {
              const diskMap = readSharesMap();
              let touched = false;
              for (const [k, rec] of Object.entries(diskMap)) {
                if (rec.projectId === projectId) {
                  diskMap[k] = {
                    ...rec,
                    projectSnapshot: {
                      ...rec.projectSnapshot,
                      ...(body.project || {}),
                      ...(body.updates || {}),
                    },
                  };
                  touched = true;
                }
              }
              if (touched) writeSharesMap(diskMap);

              if (adminDb) {
                await adminDb
                  .collection("projects")
                  .doc(projectId)
                  .set({ ...(body.project || {}), ...(body.updates || {}) }, { merge: true })
                  .catch(() => {});
              }
            }
            return new Response(JSON.stringify({ success: true }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            });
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

          if (action === "add_message") {
            const projectId = (body.projectId || "").trim();
            const msg = body.message;
            if (!projectId || !msg?.id || typeof msg.content !== "string") {
              return new Response(
                JSON.stringify({ success: false, error: "projectId and valid message are required." }),
                { status: 400, headers: { "Content-Type": "application/json" } },
              );
            }

            const msgMap = readProjectMessagesMap();
            const list = msgMap[projectId] || [];
            if (!list.some((m) => m.id === msg.id)) {
              list.push(msg);
              list.sort(
                (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
              );
              msgMap[projectId] = list.slice(-500);
              writeProjectMessagesMap(msgMap);
            }

            if (adminDb) {
              await adminDb
                .collection("projects")
                .doc(projectId)
                .collection("messages")
                .doc(msg.id)
                .set(msg, { merge: true })
                .catch(() => {});
            }

            return new Response(JSON.stringify({ success: true, message: msg }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            });
          }

          if (action === "list_messages") {
            const projectId = (body.projectId || "").trim();
            if (!projectId) {
              return new Response(JSON.stringify({ success: true, messages: [] }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
              });
            }

            const mergedMap = new Map<string, StoredProjectMessage>();
            const diskList = readProjectMessagesMap()[projectId] || [];
            for (const m of diskList) {
              if (m?.id) mergedMap.set(m.id, m);
            }

            if (adminDb) {
              try {
                const snap = await adminDb
                  .collection("projects")
                  .doc(projectId)
                  .collection("messages")
                  .orderBy("created_at", "asc")
                  .limit(500)
                  .get();
                snap.forEach((docSnap) => {
                  const m = docSnap.data() as StoredProjectMessage;
                  if (m?.id) mergedMap.set(m.id, m);
                });
              } catch {
                // fallback to disk list
              }
            }

            const sorted = Array.from(mergedMap.values()).sort(
              (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
            );
            return new Response(JSON.stringify({ success: true, messages: sorted }), {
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
