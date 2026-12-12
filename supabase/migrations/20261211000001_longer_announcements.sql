-- Announcements can hold several lines (one announcement per line).
alter table public.studio_settings drop constraint if exists studio_settings_announcement_check;
alter table public.studio_settings add constraint studio_settings_announcement_check check (length(announcement) <= 1000);
