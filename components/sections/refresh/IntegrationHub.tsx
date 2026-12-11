import Image from "next/image";
import type { CSSProperties } from "react";

import { SparkIcon } from "@/components/ui/icons.tsx";
import { InView } from "@/components/ui/InView.tsx";
import type { BuildsBlock } from "@/content/pages/types.ts";

/**
 * Our tools in a circle around the business, with a pulse that runs from each tool to the center
 * in turn. Decorative (the caption names the tools). A screenshot from Payload Media
 * (`hub.media`) replaces the drawing when one is set.
 */
export function IntegrationHub({ hub }: { hub: BuildsBlock["hub"] }) {
  if (hub.media) {
    return (
      <figure className="mx-auto w-full max-w-md">
        <Image
          src={hub.media.src}
          alt={hub.media.alt}
          width={hub.media.width}
          height={hub.media.height}
          sizes="(min-width: 1024px) 28rem, 90vw"
          className="h-auto w-full rounded-lg"
        />
        <figcaption className="mt-4 text-center text-small text-text-muted">
          {hub.caption}
        </figcaption>
      </figure>
    );
  }
  const count = hub.tools.length;
  return (
    <figure className="mx-auto w-full max-w-md">
      <InView className="hub" threshold={0.3}>
        <div aria-hidden="true" className="hub-stage">
          <span className="hub-ring" />
          {hub.tools.map((tool, index) => (
            <span
              key={tool}
              className="hub-spoke"
              style={
                {
                  "--angle": `${(360 / count) * index - 90}deg`,
                  "--seq-i": index,
                  "--seq-n": count,
                } as CSSProperties
              }
            >
              <span className="hub-pulse">
                <span className="hub-dot" />
              </span>
              <span className="hub-tool">{tool}</span>
            </span>
          ))}
          <span className="hub-center">
            <SparkIcon className="size-6 text-accent" />
            <span>{hub.center}</span>
          </span>
        </div>
      </InView>
      <figcaption className="mt-4 text-center text-small text-text-muted">{hub.caption}</figcaption>
    </figure>
  );
}
