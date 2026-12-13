{
  const status = document.querySelector("#status");
  const controls = document.querySelectorAll("button[data-screen]");
  let context;
  let sending = false;
  let activeSession;

  function refresh() {
    const session = context.getCurrentSession();
    for (const button of controls) button.disabled = !session || sending;
    if (session === activeSession && session) return;

    activeSession = session;
    status.textContent = session
      ? "Écran associé. Choisissez A ou B."
      : context.getCastState() === cast.framework.CastState.NO_DEVICES_AVAILABLE
        ? "Aucun appareil disponible. Vérifiez le réseau local et le Player Pop."
        : "Touchez l’icône Cast et choisissez le Player Pop.";
  }

  const fallback = setTimeout(() => {
    status.textContent =
      "Le SDK Cast ne répond pas. Ouvrez le lien HTTPS dans Chrome sur Android.";
  }, 10000);

  window.__onGCastApiAvailable = (available) => {
    clearTimeout(fallback);
    if (!available) {
      status.textContent =
        "Cast est indisponible dans ce navigateur. Utilisez Chrome sur Android.";
      return;
    }
    context = cast.framework.CastContext.getInstance();
    context.setOptions({
      receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
      autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED,
    });
    const events = cast.framework.CastContextEventType;
    context.addEventListener(events.CAST_STATE_CHANGED, refresh);
    context.addEventListener(events.SESSION_STATE_CHANGED, refresh);
    refresh();
  };

  for (const button of controls) {
    button.addEventListener("click", async () => {
      const session = context?.getCurrentSession();
      if (!session || sending) return;
      sending = true;
      refresh();
      const screen = button.dataset.screen;
      const label = screen.toUpperCase();
      status.textContent = `Envoi de l’écran ${label}…`;
      try {
        const url = new URL(`/test-${screen}.mp4`, location.origin);
        const media = new chrome.cast.media.MediaInfo(url.href, "video/mp4");
        media.streamType = chrome.cast.media.StreamType.BUFFERED;
        const request = new chrome.cast.media.LoadRequest(media);
        request.autoplay = true;
        await session.loadMedia(request);
        if (session === context.getCurrentSession()) {
          status.textContent = `Écran ${label} envoyé. Vérifiez le téléviseur.`;
        }
      } catch (error) {
        if (session === context.getCurrentSession()) {
          status.textContent = `Échec de l’envoi de ${label} (${error?.code ?? error}).`;
        }
      } finally {
        sending = false;
        refresh();
      }
    });
  }
}
