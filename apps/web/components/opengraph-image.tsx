import { ImageResponse } from "next/og";
import LogoIcon from "./icons/logo";
import { join } from "path";
import { readFile } from "fs/promises";

export type Props = {
  title?: string;
};

export default async function OpengraphImage(
  props?: Props,
): Promise<ImageResponse> {
  const title = props?.title;

  const file = await readFile(join(process.cwd(), "./fonts/Inter-Bold.ttf"));
  const font = Uint8Array.from(file).buffer;

  return new ImageResponse(
    <div tw="flex h-full w-full flex-col items-center justify-center bg-white">
      <LogoIcon width="428" height="146" inkColor="#0056ab" />
      {title ? (
        <p tw="mt-16 text-6xl font-bold text-[#0056ab]">{title}</p>
      ) : null}
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "Inter",
          data: font,
          style: "normal",
          weight: 700,
        },
      ],
    },
  );
}
