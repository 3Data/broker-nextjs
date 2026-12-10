"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Communicator } from "@pw2016/pw-player-communicator";

const ACTIONS = [
  "setVolume",
  "setMuted",
  "playVideo",
  "activateUserCam",
  "deactivateUserCam",
  "goToGroupChat",
  "requestVIP",
  "sendMessage",
];

const EVENTS = [
  "videoPlay",
  "videoOffline",
  "chatMessage",
  "roomModeUpdate",
  "VIPRequestStatusUpdate",
  "disconnected",
  "userCamStatus",
];

/**
 * The room's communicator: created when the room mounts, destroyed when it unmounts.
 * `events` maps an event name to its handler; the latest handlers are always used.
 * Returns the actions, the same object on every render.
 */
export const useCommunicator = (sessionToken, events) => {
  const ref = useRef(null);

  // Each call goes to the communicator alive at the time; none before it's created
  const [actions] = useState(() =>
    Object.fromEntries(
      ACTIONS.map((name) => [name, (...args) => ref.current?.[name](...args)]),
    ),
  );

  const onEvent = useEffectEvent((name, ...args) => events[name]?.(...args));

  // Created and destroyed in the same effect, so Strict Mode's extra run leaves one
  // working communicator
  useEffect(() => {
    const communicator = new Communicator({ sessionToken });
    for (const name of EVENTS) {
      communicator.on(name, (...args) => onEvent(name, ...args));
    }
    ref.current = communicator;

    return () => {
      communicator.destroy();
      ref.current = null;
    };
  }, [sessionToken]);

  return actions;
};
