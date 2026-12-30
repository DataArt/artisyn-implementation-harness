/**
 * The facts for one level, shared by both ladders: the signal that the level is needed, what it
 * adds and what it costs, and on the cloud ladder the shift it asks of people.
 */
export default function LevelFacts({
  when,
  adds,
  costs,
  people,
}: {
  when: string;
  adds: string;
  costs: string;
  people?: string;
}) {
  return (
    <dl className={people ? 'ff-facts has-people' : 'ff-facts'}>
      <div className="is-when">
        <dt>Add it when</dt>
        <dd>{when}</dd>
      </div>
      <div className="is-adds">
        <dt>What you add</dt>
        <dd>{adds}</dd>
      </div>
      <div className="is-costs">
        <dt>What it costs</dt>
        <dd>{costs}</dd>
      </div>
      {people && (
        <div className="is-people">
          <dt>For people</dt>
          <dd>{people}</dd>
        </div>
      )}
    </dl>
  );
}
