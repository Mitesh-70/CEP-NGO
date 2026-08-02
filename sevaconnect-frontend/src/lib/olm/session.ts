import Olm from '@matrix-org/olm';
import { initOlm } from './account';

function getSessionKey(roomId: string) {
  return `sevaconnect_olm_session_${roomId}`;
}

export async function loadSession(roomId: string): Promise<Olm.Session | null> {
  await initOlm();
  const pickle = localStorage.getItem(getSessionKey(roomId));
  if (pickle) {
    const session = new Olm.Session();
    session.unpickle('sevaconnect-default-pass', pickle);
    return session;
  }
  return null;
}

export function saveSession(roomId: string, session: Olm.Session) {
  const pickle = session.pickle('sevaconnect-default-pass');
  localStorage.setItem(getSessionKey(roomId), pickle);
}

export async function createOutboundSession(
  roomId: string,
  account: Olm.Account,
  peerIdentityKey: string,
  peerSignedPreKey: string,
  peerOneTimePreKey: string
): Promise<Olm.Session> {
  await initOlm();
  const session = new Olm.Session();
  session.create_outbound(
    account,
    peerIdentityKey,
    peerOneTimePreKey
  );
  saveSession(roomId, session);
  return session;
}

export async function createInboundSession(
  roomId: string,
  account: Olm.Account,
  preKeyMessage: string
): Promise<Olm.Session> {
  await initOlm();
  const session = new Olm.Session();
  session.create_inbound(account, preKeyMessage);
  account.remove_one_time_keys(session);
  saveSession(roomId, session);
  return session;
}
