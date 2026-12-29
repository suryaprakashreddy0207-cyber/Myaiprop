const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_user_123";
const BOB_UID = "bob_user_456";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules, host: emulatorHost, port: emulatorPort },
  });
});

after(async () => {
  if (testEnv) await testEnv.cleanup();
});

beforeEach(async () => {
  if (testEnv) await testEnv.clearFirestore();
});

test("Unauthenticated users cannot read or write any user collections", async () => {
  const unauth = testEnv.unauthenticatedContext().firestore();
  await assertFails(unauth.collection("users").doc(ALICE_UID).get());
  await assertFails(unauth.collection("users").doc(ALICE_UID).collection("messages").get());
  await assertFails(
    unauth.collection("users").doc(ALICE_UID).collection("actions").doc("a1").set({
      userId: ALICE_UID,
      actionType: "OPEN_APP",
      title: "Open YouTube",
      target: "com.google.android.youtube",
      status: "LAUNCHED",
      createdAt: new Date(Date.now() - 1000),
      updatedAt: new Date(Date.now() - 1000),
    })
  );
});

test("Owner can create and update profile; cross-user and extra keys rejected", async () => {
  const alice = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bob = testEnv.authenticatedContext(BOB_UID).firestore();
  const now = new Date(Date.now() - 5000);

  await assertSucceeds(
    alice.collection("users").doc(ALICE_UID).set({
      userId: ALICE_UID,
      wakeWordEnabled: true,
      autoSpeak: true,
      defaultMode: "AGENT",
      voiceSpeed: 1.0,
      voicePitch: 1.0,
      personaNote: "Be concise and proactive.",
      createdAt: now,
      updatedAt: now,
    })
  );

  await assertSucceeds(
    alice.collection("users").doc(ALICE_UID).update({
      defaultMode: "DEEP_THINK",
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Reject cross-user read and write
  await assertFails(bob.collection("users").doc(ALICE_UID).get());
  await assertFails(bob.collection("users").doc(ALICE_UID).update({ autoSpeak: false, updatedAt: new Date(Date.now() - 1000) }));

  // Reject ghost field
  await assertFails(
    alice.collection("users").doc(ALICE_UID).update({
      isAdmin: true,
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Reject future timestamp
  await assertFails(
    alice.collection("users").doc(ALICE_UID).update({
      autoSpeak: false,
      updatedAt: new Date(Date.now() + 60000),
    })
  );
});

test("Owner messages, actions, snippets, and studio records pass parity checks", async () => {
  const alice = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bob = testEnv.authenticatedContext(BOB_UID).firestore();
  const now = new Date(Date.now() - 5000);

  // Message (no @DocumentId `id` field)
  await assertSucceeds(
    alice.collection("users").doc(ALICE_UID).collection("messages").doc("msg1").set({
      userId: ALICE_UID,
      role: "user",
      text: "MyGen, open YouTube",
      mode: "FAST",
      orderSeq: 1,
      createdAt: now,
    })
  );
  // Reject id field injection
  await assertFails(
    alice.collection("users").doc(ALICE_UID).collection("messages").doc("msg2").set({
      id: "msg2",
      userId: ALICE_UID,
      role: "user",
      text: "Bad payload",
      mode: "FAST",
      orderSeq: 2,
      createdAt: now,
    })
  );
  // List own messages succeeds; bob fails
  await assertSucceeds(alice.collection("users").doc(ALICE_UID).collection("messages").get());
  await assertFails(bob.collection("users").doc(ALICE_UID).collection("messages").get());

  // Action create + status update
  await assertSucceeds(
    alice.collection("users").doc(ALICE_UID).collection("actions").doc("act1").set({
      userId: ALICE_UID,
      actionType: "ORDER_ITEM",
      title: "Order Espresso",
      target: "https://www.doordash.com/search/store/espresso",
      vendor: "DoorDash",
      detail: "1 iced oat latte",
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
    })
  );
  await assertSucceeds(
    alice.collection("users").doc(ALICE_UID).collection("actions").doc("act1").update({
      status: "LAUNCHED",
      updatedAt: new Date(Date.now() - 1000),
    })
  );
  // Reject immutable actionType mutation
  await assertFails(
    alice.collection("users").doc(ALICE_UID).collection("actions").doc("act1").update({
      actionType: "OPEN_APP",
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Code snippet create + continuation update
  await assertSucceeds(
    alice.collection("users").doc(ALICE_UID).collection("snippets").doc("snip1").set({
      userId: ALICE_UID,
      title: "Binary Search",
      language: "Kotlin",
      sourceCode: "fun binarySearch(arr: IntArray, target: Int): Int {",
      createdAt: now,
      updatedAt: now,
    })
  );
  await assertSucceeds(
    alice.collection("users").doc(ALICE_UID).collection("snippets").doc("snip1").update({
      continuation: "var low = 0; var high = arr.lastIndex",
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Studio record
  await assertSucceeds(
    alice.collection("users").doc(ALICE_UID).collection("studio_items").doc("st1").set({
      userId: ALICE_UID,
      tool: "IMAGE",
      prompt: "Minimal obsidian orb glowing cyan",
      resultSummary: "Generated 16:9 2K image",
      aspectRatio: "16:9",
      resolution: "2K",
      createdAt: now,
    })
  );
  await assertFails(bob.collection("users").doc(ALICE_UID).collection("studio_items").get());
});
