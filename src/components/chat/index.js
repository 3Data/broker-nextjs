"use client";

import { useRoom } from "@/app/contexts/room";

import { Input } from "./Input";
import { Messages } from "./Messages";

// The room's chat, through the communicator: the player runs the chat in the video-frame
export const Chat = () => {
  const { messages, sendMessage } = useRoom();

  return (
    <div className="h-full flex flex-col gap-1">
      <div className="relative grow">
        <div className="flex flex-col gap-1 rounded-md bg-slate-200 p-1 max-h-full absolute inset-0">
          <Messages messages={messages} />
          <Input sendMessage={sendMessage} />
        </div>
      </div>
    </div>
  );
};
