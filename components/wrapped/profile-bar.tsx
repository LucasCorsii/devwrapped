import Image from "next/image";
import { formatNumber } from "@/lib/format";

/** Cabeçalho fixo do deck: avatar, nome, @usuario e seguidores. */
export function ProfileBar({
  avatarUrl,
  name,
  username,
  followers,
}: {
  avatarUrl: string;
  name: string | null;
  username: string;
  followers: number;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Image
        src={avatarUrl}
        alt={`Avatar de ${username} no GitHub`}
        width={40}
        height={40}
        priority
        className="size-10 shrink-0 rounded-full bg-muted object-cover ring-2 ring-violet-400/50"
      />
      <div className="min-w-0 text-left leading-tight">
        <p className="truncate font-semibold">{name ?? username}</p>
        <p className="truncate text-xs text-muted-foreground">
          @{username} · {formatNumber(followers)}{" "}
          {followers === 1 ? "seguidor" : "seguidores"}
        </p>
      </div>
    </div>
  );
}
