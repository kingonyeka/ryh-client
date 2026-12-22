// The API sends tag keys only (review.service.ts REVIEW_TAGS); these are what the member reads.
// RV·01 also draws "Felt unrushed", which the API has no tag for.
const TAG_LABELS: Record<string, string> = {
  listened: 'Listened to me',
  clear_explanations: 'Helpful explanations',
  practical_plan: 'Clear next steps',
  on_time: 'Started on time',
  easy_video: 'Easy video call',
  felt_cared_for: 'Felt cared for',
  felt_rushed: 'Felt rushed',
  unclear_next_steps: 'Unclear next steps',
  started_late: 'Started late',
  video_problems: 'Video or sound issues',
  not_what_i_expected: 'Not what I expected',
};

/** "Listened to me"; a tag added later reads from its key ("new_tag" → "New tag"). */
export function tagLabel(key: string) {
  const label = TAG_LABELS[key];
  if (label) return label;
  const words = key.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
