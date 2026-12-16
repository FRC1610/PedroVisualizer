<script lang="ts">
  import { ExternalLink, TriangleAlert } from "@lucide/svelte";
  import { surfaceClass } from "../lib/components/ui/styles";
  import { APP_VERSION, BUILD_NAME, BUILD_REPO_URL } from "../version";
</script>

<!-- Sits under the Layers panel: says which build this is and where it lives. -->
<aside
  class={[surfaceClass, "flex flex-col gap-1 px-3 py-2.5 text-xs text-body"]}
  aria-label="About this build"
>
  <p>
    <span class="font-semibold text-heading">{BUILD_NAME}</span>
    <span class="font-mono">v{APP_VERSION}</span>
  </p>
  <p>
    This is a custom build of the Pedro Pathing Visualizer by Blackwater
    Robotics, FTC 27248.
  </p>
  <p class="flex gap-1.5">
    <TriangleAlert class="mt-0.5 size-3.5 shrink-0 text-warning" />
    <span>
      Saved locations and disabled paths don't carry over to the main
      visualizer.
    </span>
  </p>
  <a
    class="inline-flex items-center gap-1 self-start text-primary underline-offset-2 hover:underline"
    href={BUILD_REPO_URL}
    target="_blank"
    rel="noreferrer"
  >
    View our repo on GitHub <ExternalLink class="size-3" />
  </a>
</aside>
