import { RoomProvider } from "@/app/contexts/room";
import { Controls } from "@/components/Controls";
import { Video } from "@/components/Video";
import { Chat } from "@/components/chat";
import { getIframe, getPartnerToken, getRoom, sendTip } from "@/shared/api";

export default async function Webcam(props) {
  const params = await props.params;
  const { data: partnerToken } = await getPartnerToken();
  const {
    data: room,
    status,
    error,
  } = await getRoom({ nick: params.nick, partnerToken });

  if (!room) {
    return (
      <main className="container mx-auto p-2 grow">
        <p className="font-semibold">Error al obtener la sala</p>
        <p className="text-red-500">
          {status}: {error?.code} {error?.error}
        </p>
        <pre className="text-xs whitespace-pre-wrap">
          {JSON.stringify(error, null, 2)}
        </pre>
      </main>
    );
  }

  const { data: iframe } = await getIframe({ roomId: room.id, partnerToken });

  // Sends the tip with the same partner token the iframe was asked with: a new one would
  // revoke it. Next encrypts what the action captures before it reaches the browser
  async function tip({ type, amount }) {
    "use server";
    const { status, error } = await sendTip({
      roomId: room.id,
      type,
      amount,
      partnerToken,
    });
    return { status, error };
  }

  return (
    <main className="container mx-auto p-2 grow flex flex-col">
      <h1>Sala de: {room.nick}</h1>
      <div className="h-2 sm:h-8" />
      <RoomProvider
        // A new room gets a new provider, and with it a new communicator
        key={iframe.sessionToken}
        sessionToken={iframe.sessionToken}
        defaultMode={room.roomMode}
      >
        <div className="flex flex-col grow sm:grow-0 sm:grid sm:grid-cols-3 gap-1">
          <div className="sm:col-span-2">
            <Video src={iframe.urlVideo} />
            <Controls tip={tip} />
          </div>
          <div className="flex flex-col grow relative">
            <Chat />
          </div>
        </div>
      </RoomProvider>
    </main>
  );
}
