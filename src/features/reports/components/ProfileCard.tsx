import { DriverInsights, LockedDrivers, ProfileSummary, type Profile } from '@/features/assessment';

/** The radar needs at least three scores to be a shape. */
const MIN_RADAR_DRIVERS = 3;

type ProfileCardProps = {
  profile: Profile;
  /** Once Dr. Dieter has been through it, a driver with no score is left out, not locked. */
  isReviewed: boolean;
};

/** The score and drivers, as on the assessment's own results page. */
export function ProfileCard({ profile, isReviewed }: ProfileCardProps) {
  const scored = profile.drivers.filter((driver) => driver.score !== null).length;
  const isComplete = scored === profile.drivers.length;
  const hasRadar = scored >= MIN_RADAR_DRIVERS && (isReviewed || isComplete);

  return (
    <section
      aria-label="Your score"
      className="overflow-hidden rounded-lg border border-border bg-background"
    >
      <ProfileSummary
        score={profile.score}
        maxScore={profile.maxScore}
        level={profile.level}
        scale={profile.scale}
      />
      {hasRadar ? (
        <DriverInsights drivers={profile.drivers} standsOut={profile.standsOut} />
      ) : (
        !isReviewed && <LockedDrivers />
      )}
    </section>
  );
}
