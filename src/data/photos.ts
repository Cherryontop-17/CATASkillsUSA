/**
 * Placeholder photography — real SkillsUSA competition photos from Wikimedia Commons.
 * Replace any file in assets/images/photos/ with CATA's own photos (keep the file name)
 * and the whole site updates. Remove the credit line when you swap in your own.
 */
export type Photo = { src: number; caption: string; credit: string };

export const Photos = {
  team: { src: require('../../assets/images/photos/blazers-team.jpg'), caption: 'Members in official red blazers at a state leadership conference', credit: 'Germanna CC · CC BY 2.0' },
  it: { src: require('../../assets/images/photos/it-networking.jpg'), caption: 'Students wiring network cable during an IT contest', credit: 'Germanna CC · CC BY 2.0' },
  broadcast: { src: require('../../assets/images/photos/broadcast.jpg'), caption: 'Broadcast news team in the control room', credit: 'Germanna CC · CC BY 2.0' },
  wiring: { src: require('../../assets/images/photos/wiring.jpg'), caption: 'A networking competitor strips cable for termination', credit: 'Germanna CC · CC BY 2.0' },
  electrical: { src: require('../../assets/images/photos/electrical.jpg'), caption: 'An electrical competitor waits to present his project to the judges', credit: 'Germanna CC · CC BY 2.0' },
  stage: { src: require('../../assets/images/photos/nlsc-stage.jpg'), caption: 'Opening session of the National Leadership & Skills Conference', credit: 'Non-dropframe · CC BY-SA 3.0' },
  awards: { src: require('../../assets/images/photos/awards-case.jpg'), caption: 'A chapter’s SkillsUSA state awards on display', credit: 'Leehspride · CC BY-SA 3.0' },
} satisfies Record<string, Photo>;

export type PhotoId = keyof typeof Photos;

export const Gallery: PhotoId[] = ['team', 'broadcast', 'it', 'stage', 'wiring', 'awards'];

export const PhotoCredits = 'Placeholder photos: Germanna Community College (CC BY 2.0), Non-dropframe and Leehspride (CC BY-SA 3.0), via Wikimedia Commons.';
