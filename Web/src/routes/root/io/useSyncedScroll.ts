import { useLayoutEffect, useRef } from "react";
import {
  Whitespace,
  WhitespaceOrComma,
} from "../../../utilities/ArrayExtensions";
import { ECategory } from "../../../utilities/Enums";
import { ToCategory } from "../../../utilities/EnumsExtensions";

export function GetWrap(value: string, category: string | null) {
  const separator =
    ToCategory(category) === ECategory.LinkZip ? Whitespace : WhitespaceOrComma;
  return value.includes("\n") || value.trim().search(separator) !== -1
    ? "off"
    : "soft";
}

export function useSyncedScroll(outputValue: string | undefined) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const outputRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const input = inputRef.current;
    const output = outputRef.current;
    if (!input || !output) {
      return;
    }

    // Results may arrive after the user has already scrolled the input.
    let top = input.scrollTop;
    const fields = [input, output].map((element) => ({
      element,
      lastTop: element.scrollTop,
      height: element.clientHeight,
    }));

    // Keep the requested offset even when only one field can reach it.
    const align = () => {
      for (const field of fields) {
        const { element } = field;
        if (element.scrollTop !== top) {
          element.scrollTop = top;
        }
        field.lastTop = element.scrollTop;
        field.height = element.clientHeight;
      }
    };

    const onScroll = (event: Event) => {
      const field = event.currentTarget === input ? fields[0] : fields[1];
      const { element } = field;
      // Ignore our own scroll events and browser adjustments during a resize.
      if (
        element.scrollTop === field.lastTop ||
        element.clientHeight !== field.height
      ) {
        return;
      }
      top = element.scrollTop;
      align();
    };

    align();
    const observer = new ResizeObserver(align);
    for (const { element } of fields) {
      element.addEventListener("scroll", onScroll);
      observer.observe(element);
    }
    return () => {
      observer.disconnect();
      for (const { element } of fields) {
        element.removeEventListener("scroll", onScroll);
      }
    };
  }, [outputValue]);

  return { inputRef, outputRef };
}
