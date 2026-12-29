import { Textarea } from "@mantine/core";
import ActionIconEx from "../../../components/ActionIconEx";
import { useUCContext } from "../../../contexts/UCContext";
import classes from "./IO.module.css";
import {
  FindIconCopy,
  FindTooltipCopy,
  HandleButtonIconCopy,
  FindIconClear,
  FindTooltipClear,
} from "./IOShortcutMenu";
import { URLSearchParamsEx } from "../../../utilities/URLSearchParamsEx";
import { RefObject, useEffect } from "react";
import { GetWrap } from "./useSyncedScroll";

function Output({
  textareaRef,
}: {
  textareaRef: RefObject<HTMLTextAreaElement>;
}) {
  const context = useUCContext();
  const [outputValue, setOutputValue] = context!.GetOutput();

  const searchParamsEx = new URLSearchParamsEx(context);
  const category = searchParamsEx.GetCategory();

  useEffect(() => {
    if (context!.GetInputChanged()) {
      return;
    }

    setOutputValue(context!.GetFromToDefaultValue(category, false) || "");
  }, [context, category]);

  return (
    <div style={{ position: "relative" }}>
      <Textarea
        ref={textareaRef}
        wrap={GetWrap(outputValue, category)}
        variant="filled"
        resize="vertical"
        classNames={{ input: classes.io }}
        readOnly
        size="md"
        radius="md"
        label="Output"
        description="Output From Values Above"
        placeholder="Example..."
        value={outputValue}
        onChange={(event) => setOutputValue(event.currentTarget.value)}
      />

      <ActionIconEx
        onClick={() => setOutputValue("")}
        findIcon={FindIconClear}
        findTooltip={FindTooltipClear}
        style={{
          position: "absolute",
          top: 10,
          right: 10,
        }}
      />

      <ActionIconEx
        onClick={() => {
          HandleButtonIconCopy(outputValue);
        }}
        findIcon={FindIconCopy}
        findTooltip={FindTooltipCopy}
        style={{
          position: "absolute",
          top: 10,
          right: 45,
        }}
      />
    </div>
  );
}

export default Output;
