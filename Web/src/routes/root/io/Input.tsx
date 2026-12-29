import { Textarea } from "@mantine/core";
import ActionIconEx from "../../../components/ActionIconEx";
import { useUCContext } from "../../../contexts/UCContext";
import classes from "./IO.module.css";
import {
  FindIconClear,
  FindTooltipClear,
  FindIconCopy,
  FindTooltipCopy,
  HandleButtonIconCopy,
} from "./IOShortcutMenu";
import { URLSearchParamsEx } from "../../../utilities/URLSearchParamsEx";
import { RefObject, useEffect } from "react";
import { GetWrap } from "./useSyncedScroll";

function Input({
  textareaRef,
}: {
  textareaRef: RefObject<HTMLTextAreaElement>;
}) {
  const context = useUCContext();
  const [inputValue, setInputValue] = context!.GetInput();

  const searchParamsEx = new URLSearchParamsEx(context);
  const category = searchParamsEx.GetCategory();
  const defaultValue = context!.GetFromToDefaultValue(category, true) ?? "";
  const inputChanged = context!.GetInputChanged();

  useEffect(() => {
    if (!inputChanged) {
      setInputValue(defaultValue);
    }
  }, [category, defaultValue, inputChanged, setInputValue]);

  return (
    <div style={{ position: "relative" }}>
      <Textarea
        ref={textareaRef}
        wrap={GetWrap(inputValue, category)}
        variant="filled"
        classNames={{ input: classes.io }}
        size="md"
        radius="md"
        label="Input"
        resize="vertical"
        description="Input Your Values Below"
        placeholder="Example..."
        value={inputValue}
        onChange={(event) => {
          context!.SetInputChanged();
          setInputValue(event.currentTarget.value);
        }}
      />

      <ActionIconEx
        onClick={() => setInputValue("")}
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
          HandleButtonIconCopy(inputValue);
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

export default Input;
