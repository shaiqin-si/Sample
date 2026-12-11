import type { Track } from './labStore'
const ai: Record<number, string[]> = {
  3: ['Smart tools around us', 'Sorting by features', 'Learning from examples'],
  4: ['Recognising patterns', 'Collecting useful data', 'Making predictions'],
  5: ['Machines that learn', 'Training with examples', 'Fair decisions'],
  6: [
    'Introduction to Artificial Intelligence and Everyday Examples',
    'Basic Data Concepts',
    'Simple Pattern Recognition and Decision Making',
    'Ethics and Digital Responsibility',
  ],
  7: ['Data and decisions', 'Learning from labelled examples', 'Evaluating predictions', 'Responsible AI'],
  8: ['AI Project Lifecycle', 'Data acquisition', 'Training a model', 'Evaluating an AI project'],
}
const ct: Record<number, string[]> = {
  3: ['Finding patterns', 'Putting steps in order'],
  4: ['Breaking problems into parts', 'Writing instructions'],
  5: ['Algorithms in everyday life', 'Testing a solution'],
  6: [
    'Patterns in Mathematics',
    'Lines and Angles',
    'Number Play',
    'Data Handling and Presentation',
    'Prime Time',
    'Perimeter and Area',
    'Fractions',
    'Playing with Constructions',
    'Symmetry',
    'The Other Side of Zero',
  ],
  7: ['Reasoning with conditions', 'Building a decision tree'],
  8: ['Designing algorithms', 'Testing and debugging'],
}
export function chaptersFor(grade: number, tracks: readonly Track[] = ['AI', 'CT']) {
  return [
    { track: 'AI', titles: ai[grade] ?? [] },
    { track: 'CT', titles: ct[grade] ?? [] },
  ].filter(group => tracks.some(track => track === group.track)).flatMap(({ track, titles }) =>
    titles.map((title, index) => ({
      id: track + (index + 1),
      label: track + ' · Chapter ' + (index + 1),
      title,
    })),
  )
}
