import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Platform, Share, View } from 'react-native';

import { Countdown, Screen } from '@/components/kit';
import { Button, Card, Divider, Empty, HazardStripe, Icon, Pill, T } from '@/components/ui';
import { KindMeta } from '@/data/calendar';
import { fmtEventWhen, isCheckinOpen, isPast } from '@/lib/dates';
import { cancelReminder, confirmAction, haptic, notify, scheduleReminder } from '@/lib/device';
import { useApp } from '@/store/useApp';
import { Colors, Space } from '@/theme/tokens';

export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ev = useApp((s) => s.events.find((e) => e.id === id));
  const going = useApp((s) => !!s.rsvps[id]);
  const checkedIn = useApp((s) => s.checkins[id]);
  const reminder = useApp((s) => s.reminders[id]);
  const role = useApp((s) => s.profile.role);
  const toggleRsvp = useApp((s) => s.toggleRsvp);
  const setReminder = useApp((s) => s.setReminder);
  const removeEvent = useApp((s) => s.removeEvent);

  if (!ev) {
    return (
      <Screen back>
        <Empty icon="alert-circle" title="Event not found" />
      </Screen>
    );
  }
  const meta = KindMeta[ev.kind];
  const past = isPast(ev);
  const attendable = ev.kind === 'chapter' || ev.kind === 'competition' || ev.kind === 'service';
  const open = attendable && isCheckinOpen(ev);

  const toggleReminder = async () => {
    if (reminder) {
      await cancelReminder(reminder);
      setReminder(ev.id, null);
      return;
    }
    const nid = await scheduleReminder(ev);
    if (nid) {
      haptic.success();
      setReminder(ev.id, nid);
    } else {
      notify('Reminders unavailable', Platform.OS === 'web' ? 'Reminders work in the mobile app.' : 'Allow notifications for CATA SkillsUSA in Settings.');
    }
  };

  return (
    <Screen back eyebrow={`${meta.label} event`}>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        <Pill label={meta.label} color={meta.color} solid />
        {ev.points ? <Pill label={`+${ev.points} Level UP pts`} color={Colors.goldText} /> : null}
        {ev.sample ? <Pill label="Sample event" color={Colors.textFaint} /> : null}
        {ev.tba ? <Pill label="Dates TBA" color={Colors.danger} /> : null}
      </View>
      <T v="display" style={{ marginTop: Space.md, fontSize: 40, lineHeight: 40 }}>
        {ev.title}
      </T>
      <HazardStripe height={6} color={meta.color} style={{ marginVertical: Space.lg, width: 90 }} />

      <Card>
        <Row icon="time" label="When" value={fmtEventWhen(ev)} />
        {ev.location && (
          <>
            <Divider />
            <Row icon="location" label="Where" value={ev.location} />
          </>
        )}
        {ev.desc && (
          <>
            <Divider />
            <T v="body" color={Colors.textDim}>
              {ev.desc}
            </T>
          </>
        )}
      </Card>

      {!past && !ev.tba && (
        <View style={{ marginTop: Space.xl, gap: Space.sm }}>
          <T v="label">T-minus</T>
          <Countdown target={ev.start} />
        </View>
      )}

      <View style={{ gap: Space.md, marginTop: Space.xl }}>
        {checkedIn ? (
          <Card accent={Colors.success}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon name="checkmark-done-circle" size={26} color={Colors.success} />
              <T v="h3">Checked in · points earned</T>
            </View>
          </Card>
        ) : (
          open && <Button label="Check in now" icon="qr-code" onPress={() => router.push({ pathname: '/checkin', params: { eventId: ev.id } })} />
        )}
        {!past && attendable && (
          <Button label={going ? 'You’re going ✓' : 'RSVP — I’ll be there'} variant={going ? 'dark' : 'gold'} icon={going ? 'checkmark' : 'hand-right'} onPress={() => toggleRsvp(ev.id)} />
        )}
        {!past && !ev.tba && <Button label={reminder ? 'Reminder set — tap to cancel' : 'Remind me'} variant="ghost" icon={reminder ? 'notifications' : 'notifications-outline'} onPress={toggleReminder} />}
        {ev.url && <Button label="Official info" variant="ghost" icon="open-outline" onPress={() => WebBrowser.openBrowserAsync(ev.url!)} />}
        <Button
          label="Share"
          variant="ghost"
          icon="share-outline"
          onPress={() => Share.share({ message: `${ev.title} — ${fmtEventWhen(ev)}${ev.location ? ` @ ${ev.location}` : ''}\nvia CATA SkillsUSA` })}
        />
        {role !== 'member' && attendable && !past && <Button label="Host check-in for this event" icon="radio" variant="dark" onPress={() => router.push({ pathname: '/host', params: { eventId: ev.id } })} />}
        {role !== 'member' && (
          <Button
            label="Delete event"
            variant="ghost"
            icon="trash-outline"
            onPress={() =>
              confirmAction('Delete event?', ev.title, () => {
                removeEvent(ev.id);
                router.back();
              })
            }
          />
        )}
      </View>
    </Screen>
  );
}

function Row({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
      <Icon name={icon} size={18} color={Colors.chalk} />
      <View style={{ flex: 1 }}>
        <T v="label" style={{ color: Colors.textFaint, fontSize: 9 }}>
          {label}
        </T>
        <T v="bodyStrong">{value}</T>
      </View>
    </View>
  );
}
