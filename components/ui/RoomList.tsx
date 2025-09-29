import Link from "next/link";
import { Button } from "./button";
import { Separator } from "./separator";
import { IUserRoom } from "@/types";

const RoomList = ({
  rooms,
  emptyMessage,
}: {
  rooms: IUserRoom[];
  emptyMessage: string;
}) => {
  if (Object.keys(rooms).length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  return (
    <ul className="space-y-2">
      {rooms.map((room, index) => (
        <div key={room.id}>
          <li className="flex items-center justify-between py-3">
            <div>
              <p className="font-medium text-foreground">{room.name}</p>
              <p className="text-sm text-muted-foreground">Code: {room.code}</p>
            </div>
            <Link href={`/rooms/${room.id}`}>
              <Button variant="secondary" size="sm">
                Enter
              </Button>
            </Link>
          </li>
          {index < rooms.length - 1 && <Separator className="bg-border/60" />}
        </div>
      ))}
    </ul>
  );
};

export default RoomList;
