"use client";

import { useTransition } from "react";
import { twMerge } from "tailwind-merge";

import { useRoom } from "@/app/contexts/room";
import { tip } from "@/app/webcam/[nick]/actions";

import { ControlButton } from "@/components/ControlButton";

import { Volume2Icon, VolumeXIcon, WebcamIcon } from "lucide-react";

export const Controls = () => {
  const {
    roomId,
    partnerToken,
    muted,
    toggleMute,
    volume,
    setVolume,
    playing,
    goToGroupChat,
    goToVIP,
    roomMode,
    requestingVIP,
    activateUserCam,
    deactivateUserCam,
    userCamStatus,
    disconnected,
  } = useRoom();

  const shareWebcamDisabled =
    !playing || disconnected || (roomMode !== "private" && roomMode !== "vip");

  const privateDisabled =
    !playing ||
    disconnected ||
    roomMode === "private" ||
    roomMode === "vip" ||
    requestingVIP;

  const vipDisabled =
    !playing || disconnected || roomMode === "vip" || requestingVIP;

  // Tips go from the partner's server to the API, as a real partner would send them;
  // they come back through the player as chat messages
  const [sendingTip, startTip] = useTransition();
  // The API decides whether a tip is valid; only avoid double clicks
  const tipDisabled = sendingTip;

  const sendTip = ({ type, amount }) =>
    startTip(async () => {
      const { status, error } = await tip({
        roomId,
        type,
        amount,
        partnerToken,
      });
      console.log("tip", { type, amount, status, error });
      if (error) alert(`Error en la propina (${status}): ${JSON.stringify(error)}`);
    });

  return (
    <div className="bg-slate-200 p-1.5 rounded-md rounded-t-none flex items-center gap-1">
      <input
        type="range"
        min={0}
        max={1}
        step={0.1}
        disabled={!playing}
        className="accent-white h-1 w-16 max-sm:hidden"
        value={volume}
        onChange={(e) => setVolume(Number(e.target.value))}
      />
      <ControlButton onClick={toggleMute} disabled={!playing}>
        <div className="flex items-center gap-1">
          {muted ? (
            <VolumeXIcon className="size-4" />
          ) : (
            <Volume2Icon className="size-4" />
          )}
          <span>{volume * 100}%</span>
        </div>
      </ControlButton>
      <div className="grow" />
      <ControlButton
        onClick={
          userCamStatus === "ready" ? deactivateUserCam : activateUserCam
        }
        disabled={shareWebcamDisabled}
        className={twMerge(
          userCamStatus === "ready" &&
            "bg-emerald-500 hover:enabled:bg-emerald-500",
        )}
      >
        <WebcamIcon className="size-4" />
      </ControlButton>
      <ControlButton onClick={goToGroupChat} disabled={privateDisabled}>
        Ir a privado
      </ControlButton>
      <ControlButton onClick={goToVIP} disabled={vipDisabled}>
        {requestingVIP ? "Solicitando..." : "Solicitar VIP"}
      </ControlButton>
      <ControlButton
        onClick={() => sendTip({ type: "credits", amount: 1 })}
        disabled={tipDisabled}
      >
        Propina 1
      </ControlButton>
      <ControlButton
        onClick={() => sendTip({ type: "toy", amount: 2 })}
        // A toy only works with the user in the room (a tip goes even offline)
        disabled={tipDisabled || !playing || disconnected}
      >
        Toy 2
      </ControlButton>
    </div>
  );
};
