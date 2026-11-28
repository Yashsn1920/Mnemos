import { createMessageClient } from "./protocol";
import { sendRuntimeMessage } from "../browser/runtime";

export const messageClient = createMessageClient(sendRuntimeMessage);
