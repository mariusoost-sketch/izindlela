-- Optional example seed. Clearly example data. Do not run this on a production ledger
-- if you want that ledger to contain only claims a person has actually called.

insert into public_claim (
  id, project_id, statement, called_on, horizon, confidence, structure, outcome, outcome_note, author_label, example
) values
(
  'claim-cohort',
  'sa-2040',
  'The cohort of young people seeking first work in the early 2030s will remain large.',
  '2026-11-28',
  '2030–2035',
  'high',
  'stable',
  'open',
  'Example. Directional claim. Confirm the count before citing one. No claim is made about absorption into decent work.',
  'Example roundtable',
  true
),
(
  'claim-compact',
  'sa-2040',
  'A durable social compact around the energy transition will be in place by 2030.',
  '2026-11-28',
  '2030',
  null,
  'unstable',
  'open',
  'Example. Structure is not stable. Confidence is withheld.',
  'Example roundtable',
  true
),
(
  'claim-subsidy',
  'sa-2040',
  'A youth wage subsidy, on its own, would bend youth unemployment within five years.',
  '2019-06-04',
  '2024',
  null,
  'unstable',
  'withdrawn',
  'Example. Withdrawn because a single instrument was treated as a cause.',
  'Example roundtable',
  true
)
on conflict (id) do nothing;
