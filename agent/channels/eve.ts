import { eveChannel } from "eve/channels/eve";
import { localDev, none, vercelOidc } from "eve/channels/auth";

export default eveChannel({
  // Allow anonymous visitors to use the public demo.
  auth: [vercelOidc(), localDev(), none()],
});
