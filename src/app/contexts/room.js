"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { checkAudio } from "@/shared/utils";
import { useCommunicator } from "@/shared/useCommunicator";

const Room = createContext();

export const RoomProvider = ({
  children,
  sessionToken,
  defaultMode = "offline",
}) => {
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [roomMode, setRoomMode] = useState(defaultMode);
  const [requestingVIP, setRequestingVIP] = useState(false);
  const [userCamStatus, setUserCamStatus] = useState(null);
  const [disconnectionReason, setDisconnectionReason] = useState(null);
  const [messages, setMessages] = useState([]);

  const communicator = useCommunicator(sessionToken, {
    videoPlay: () => {
      setPlaying(true);
      if (!checkAudio()) setMuted(true);
    },
    roomModeUpdate: setRoomMode,
    VIPRequestStatusUpdate: (status) => {
      switch (status) {
        case "requesting":
          setRequestingVIP(true);
          break;
        case "rejected":
        case "accepted":
        case "cancelled":
          setRequestingVIP(false);
          break;
        // no default
      }
    },
    userCamStatus: (status) => setUserCamStatus(status.toLowerCase()),
    disconnected: setDisconnectionReason,
    chatMessage: (message) => setMessages((current) => [...current, message]),
  });

  const toggleMute = () => setMuted(!muted);

  const goToVIP = () => {
    communicator.requestVIP();
    setRequestingVIP(true);
  };

  // Sync mute and volume with the player
  useEffect(() => {
    communicator.setMuted(muted);
  }, [communicator, muted]);
  useEffect(() => {
    communicator.setVolume(volume);
  }, [communicator, volume]);

  return (
    <Room.Provider
      value={{
        playing,
        muted,
        toggleMute,
        goToGroupChat: communicator.goToGroupChat,
        goToVIP,
        roomMode,
        volume,
        setVolume,
        requestingVIP,
        activateUserCam: communicator.activateUserCam,
        deactivateUserCam: communicator.deactivateUserCam,
        userCamStatus,
        disconnectionReason,
        disconnected: !!disconnectionReason,
        messages,
        sendMessage: communicator.sendMessage,
      }}
    >
      {children}
    </Room.Provider>
  );
};

export const useRoom = () => useContext(Room);
