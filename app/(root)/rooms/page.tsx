import MyRooms from "@/components/shared/MyRooms";
import JoinRoomForm from "@/components/shared/JoinRoomForm";
import CreateRoomForm from "@/components/shared/CreateRoomForm";

export default function RoomPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <h1 className="text-4xl font-bold text-center mb-8 sm:mb-12 text-primary">
        Rooms
      </h1>

      {/* The main layout grid */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* MyRooms will span both columns on large screens */}
        <div className="lg:col-span-2">
          <MyRooms />
        </div>

        {/* These two will sit side-by-side on large screens, each taking one column */}
        <div>
          <JoinRoomForm />
        </div>
        <div>
          <CreateRoomForm />
        </div>
      </div>
    </div>
  );
}
