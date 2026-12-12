import { useEffect } from "react";
import {
  useRive,
  useViewModel,
  useViewModelInstance,
  useViewModelInstanceBoolean,
  useViewModelInstanceNumber,
} from "@rive-app/react-canvas";
import { MOODS, rivUrl, type Character, type Mood } from "./moods";

type Props = {
  character?: Character;
  mood: Mood;
  accents?: boolean;
  size?: number;
};

/**
 * Data Binding version (Rive's recommended API).
 * The file has a view model called "Character" with a number `mood` and a boolean `accents`;
 * the state machine "CharacterViewModelMachine" reads them. We only write the properties.
 *
 * To switch to another .riv, remount the component with a `key` (useRive loads its file once).
 */
export function Mascot({ character = "kiko", mood, accents = true, size = 320 }: Props) {
  const { rive, RiveComponent } = useRive({
    src: rivUrl(character),
    stateMachines: "CharacterViewModelMachine",
    autoplay: true,
  });

  // Find the view model by its name in the Rive editor, take the instance saved in the
  // file as default, and bind it to this Rive instance.
  const viewModel = useViewModel(rive, { name: "Character" });
  const instance = useViewModelInstance(viewModel, { useDefault: true, rive });

  const { setValue: setMood } = useViewModelInstanceNumber("mood", instance);
  const { setValue: setAccents } = useViewModelInstanceBoolean("accents", instance);

  useEffect(() => {
    if (instance) setMood(MOODS[mood]);
  }, [instance, mood, setMood]);

  useEffect(() => {
    if (instance) setAccents(accents);
  }, [instance, accents, setAccents]);

  return <RiveComponent role="img" aria-label={`${character}, ${mood}`} style={{ width: size, height: size }} />;
}
