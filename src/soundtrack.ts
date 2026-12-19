export const soundtrack = {
  audio: '/music/505.mp3',
  credit: '505 · Arctic Monkeys',
};

// Decode once when the visitor turns on sound. A new one-shot source
// can play immediately at each detent without seeking a media element.
export async function prepareWheelClick(context: AudioContext) {
  const response = await fetch('/sounds/project-click.wav');
  if (!response.ok) throw new Error('Could not load wheel click');
  const sample = await context.decodeAudioData(await response.arrayBuffer());
  const level = context.createGain();
  level.gain.value = .35;
  level.connect(context.destination);
  let previous: AudioBufferSourceNode | undefined;
  let last = -Infinity;
  return {
    play() {
      if (context.state !== 'running' || context.currentTime - last < .09) return;
      previous?.stop();
      const source = context.createBufferSource();
      source.buffer = sample;
      source.connect(level);
      source.start();
      previous = source;
      last = context.currentTime;
    },
    stop() {
      previous?.stop();
    },
  };
}
