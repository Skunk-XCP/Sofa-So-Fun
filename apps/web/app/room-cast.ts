import { themes, type Theme } from "./salon-calendar";
type Receiver = {
  addCustomMessageListener: (
    namespace: string,
    listener: (event: { data: unknown }) => void,
  ) => void;
  start: (options: { disableIdleTimeout: boolean }) => void;
};
type SessionEvent = { sessionState: string; errorCode?: string };
type Sender = {
  addEventListener: (
    type: string,
    listener: (event: SessionEvent) => void,
  ) => void;
  removeEventListener: (
    type: string,
    listener: (event: SessionEvent) => void,
  ) => void;
  setOptions: (options: { receiverApplicationId: string }) => void;
  requestSession: () => Promise<void>;
  getCurrentSession: () => {
    sendMessage: (namespace: string, data: unknown) => Promise<void>;
  } | null;
};
const namespace = "urn:x-cast:com.sofasofun.room";
const sdk = window as Window & {
  __onGCastApiAvailable?: (available: boolean) => void;
  cast?: {
    framework: {
      CastContext: { getInstance: () => Sender };
      CastContextEventType: { SESSION_STATE_CHANGED: string };
      SessionState: {
        SESSION_STARTED: string;
        SESSION_RESUMED: string;
        SESSION_START_FAILED: string;
      };
      CastReceiverContext: { getInstance: () => Receiver };
    };
  };
};

let sender: Promise<Sender> | undefined;
export function loadSender(id: string) {
  sender ??= new Promise((resolve, reject) => {
    sdk.__onGCastApiAvailable = (available) => {
      const context = available
        ? sdk.cast?.framework.CastContext.getInstance()
        : undefined;
      if (!context) {
        reject(new Error("Cast indisponible"));
        return;
      }
      context.setOptions({ receiverApplicationId: id });
      resolve(context);
    };
    const script = document.createElement("script");
    script.src =
      "https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1";
    script.onerror = () => reject(new Error("SDK Cast inaccessible"));
    document.head.append(script);
  });
  return sender;
}
function castError(step: string, error: unknown) {
  const raw =
    typeof error === "object" && error !== null && "code" in error
      ? error.code
      : error;
  const code =
    typeof raw === "string" && /^[a-z0-9_]{1,48}$/i.test(raw) ? raw : null;
  return new Error(code ? step + " · " + code : step + " impossible.");
}

export async function connectCast(
  context: Sender,
  pairing: () => Promise<string>,
) {
  try {
    await context.requestSession();
  } catch (error) {
    throw castError("Ouverture de la session Cast", error);
  }
  await sendPairing(context, pairing);
}

export function pairFromLauncher(
  context: Sender,
  pairing: () => Promise<string>,
  onError: (error: unknown) => void,
) {
  const framework = sdk.cast?.framework;
  if (!framework) return;
  const eventType = framework.CastContextEventType.SESSION_STATE_CHANGED;
  const states = framework.SessionState;
  function onSession(event: SessionEvent) {
    if (
      event.sessionState === states.SESSION_STARTED ||
      event.sessionState === states.SESSION_RESUMED
    ) {
      void sendPairing(context, pairing).catch(onError);
    } else if (event.sessionState === states.SESSION_START_FAILED) {
      onError(castError("Ouverture de la session Cast", event.errorCode));
    }
  }
  context.addEventListener(eventType, onSession);
  return () => context.removeEventListener(eventType, onSession);
}

export async function sendPairing(
  context: Sender,
  pairing: () => Promise<string>,
) {
  const session = context.getCurrentSession();
  if (!session) throw new Error("Session Cast absente");
  const token = await pairing();
  try {
    await session.sendMessage(namespace, { pairing: token });
  } catch (error) {
    throw castError("Envoi de la demande d’association Cast", error);
  }
}
export type Preview = {
  theme?: Theme;
  scene: "home" | "quiz" | "murder" | "catalog" | "left" | "right" | "start";
  lang: "fr" | "en";
  progress: number;
};
export async function showPreview(context: Sender, preview: Preview) {
  const session = context.getCurrentSession();
  if (!session) throw new Error("Session Cast absente");
  await session.sendMessage(namespace, preview);
}
function isPreview(data: unknown): data is Preview {
  return (
    !!data &&
    typeof data === "object" &&
    (!("theme" in data) || themes.some((theme) => theme === data.theme)) &&
    "scene" in data &&
    (data.scene === "home" ||
      data.scene === "quiz" ||
      data.scene === "catalog" ||
      data.scene === "left" ||
      data.scene === "right" ||
      data.scene === "start" ||
      data.scene === "murder") &&
    "lang" in data &&
    (data.lang === "fr" || data.lang === "en") &&
    "progress" in data &&
    typeof data.progress === "number" &&
    data.progress >= 0 &&
    data.progress <= 1
  );
}
export type Trial = {
  scene: "trial";
  elapsed: number;
  answered: boolean;
  jojo: boolean;
};
export async function sendTrial(context: Sender, sample: Trial) {
  const session = context.getCurrentSession();
  if (!session) throw Error("Session Cast absente");
  await session.sendMessage(namespace, sample);
}
function isTrial(data: unknown): data is Trial {
  return (
    !!data &&
    typeof data === "object" &&
    "scene" in data &&
    data.scene === "trial" &&
    "elapsed" in data &&
    typeof data.elapsed === "number" &&
    Number.isFinite(data.elapsed) &&
    data.elapsed >= 0 &&
    data.elapsed <= 60000 &&
    "answered" in data &&
    typeof data.answered === "boolean" &&
    "jojo" in data &&
    typeof data.jojo === "boolean"
  );
}
export function receiveCast(
  onPair: (token: string) => void,
  onError: () => void,
  onPreview: (data: Preview | Trial) => void,
) {
  const script = document.createElement("script");
  script.src =
    "https://www.gstatic.com/cast/sdk/libs/caf_receiver/v3/cast_receiver_framework.js";
  script.onload = () => {
    try {
      const context = sdk.cast?.framework.CastReceiverContext.getInstance();
      if (!context) {
        onError();
        return;
      }
      context.addCustomMessageListener(namespace, ({ data }) => {
        if (
          data &&
          typeof data === "object" &&
          "pairing" in data &&
          typeof data.pairing === "string" &&
          /^[A-Za-z0-9_-]{43}$/.test(data.pairing)
        )
          onPair(data.pairing);
        else if (isPreview(data) || isTrial(data)) onPreview(data);
      });
      context.start({ disableIdleTimeout: true });
    } catch {
      onError();
    }
  };
  script.onerror = onError;
  document.head.append(script);
  return () => script.remove();
}

export function observeLauncher(
  context: Sender,
  change: (active: boolean) => void,
) {
  const framework = sdk.cast?.framework;
  if (!framework) return;
  const type = framework.CastContextEventType.SESSION_STATE_CHANGED;
  const onChange = ({ sessionState }: SessionEvent) => {
    if (
      sessionState === framework.SessionState.SESSION_STARTED ||
      sessionState === framework.SessionState.SESSION_RESUMED
    )
      change(true);
    if (sessionState === "SESSION_ENDED") change(false);
  };
  context.addEventListener(type, onChange);
  return () => context.removeEventListener(type, onChange);
}
