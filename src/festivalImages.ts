import { ImageSourcePropType } from 'react-native';
import { FestivalCategory } from './types';

const CULTURAL_IMG = require('../assets/festivals/cultural.jpg');
const TRADITIONAL_IMG = require('../assets/festivals/traditional.jpg');
const NATIVE_IMG = require('../assets/festivals/native.jpg');
const TECH_IMG = require('../assets/festivals/tech.jpg');

export const FESTIVAL_COVER_IMAGES: Record<
  FestivalCategory,
  ImageSourcePropType
> = {
  Cultural: CULTURAL_IMG,
  Traditional: TRADITIONAL_IMG,
  Native: NATIVE_IMG,
  Music: CULTURAL_IMG,
  Tech: TECH_IMG,
  Sports: CULTURAL_IMG,
  Food: TRADITIONAL_IMG,
};

export function getFestivalCoverImage(
  category: FestivalCategory
): ImageSourcePropType {
  return FESTIVAL_COVER_IMAGES[category] ?? CULTURAL_IMG;
}
