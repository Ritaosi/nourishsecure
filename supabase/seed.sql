-- Sample locations around the Jackson, MS metro area (matches the "Richland, MS"
-- example used in the product's search placeholder). Replace/add real partner
-- locations here before going live.

insert into public.locations (name, category, address, hours, lat, lng, image_url, tags, phone) values
  ('Riverside Campus Pantry', 'pantry', '418 Elm St, Jackson, MS', 'Mon-Fri, 10am-6pm', 32.2988, -90.2101, 'https://picsum.photos/seed/riverside-pantry/480/360', array['Fresh produce', 'No ID required', 'Student priority'], '(601) 555-0142'),
  ('Harvest Table Community Kitchen', 'kitchen', '77 Bayard Ave, Jackson, MS', 'Daily, 4pm-8pm', 32.3020, -90.1800, 'https://picsum.photos/seed/harvest-table/480/360', array['Hot meals', 'Family friendly'], '(601) 555-0198'),
  ('Greenline Farmers Market', 'market', '1200 Fondren Ave, Jackson, MS', 'Sat & Sun, 8am-2pm', 32.3346, -90.1789, 'https://picsum.photos/seed/greenline-market/480/360', array['Fresh produce', 'SNAP doubled', 'Seasonal produce'], '(601) 555-0110'),
  ('Fresh Start Mobile Market', 'market', 'Lot behind Central Library, Jackson, MS', 'Tue & Fri, 10am-2pm', 32.2988, -90.1848, 'https://picsum.photos/seed/fresh-start/480/360', array['Produce', 'Cash & SNAP'], '(601) 555-0177'),
  ('Ridgeland Community Garden', 'garden', '600 Highland Colony Pkwy, Ridgeland, MS', 'Dawn-dusk, self-serve rows', 32.4302, -90.1315, 'https://picsum.photos/seed/ridgeland-garden/480/360', array['Volunteer-grown', 'Free'], null),
  ('Clinton Neighborhood Pantry', 'pantry', '210 Springridge Rd, Clinton, MS', 'Wed & Sat, 9am-1pm', 32.3421, -90.3218, 'https://picsum.photos/seed/clinton-pantry/480/360', array['Shelf-stable', 'Walk-in welcome'], '(601) 555-0133'),
  ('Pearl Community Kitchen', 'kitchen', '55 Riverwind Dr, Pearl, MS', 'Mon, Wed, Fri, 5pm-7pm', 32.2699, -90.1315, 'https://picsum.photos/seed/pearl-kitchen/480/360', array['Hot meals', 'Vegetarian option'], '(601) 555-0165')
on conflict do nothing;
