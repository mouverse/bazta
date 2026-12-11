import OpengraphImage from "components/opengraph-image";
import { getCategory } from "lib/bazta";

export default async function Image({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  const category = await getCategory((await params).collection);

  return await OpengraphImage({ title: category?.title });
}
