import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Field } from '@/components/field';
import { Screen } from '@/components/kit';
import { Button, Icon, T } from '@/components/ui';
import { haptic } from '@/lib/device';
import { useApp } from '@/store/useApp';
import { Colors, Space } from '@/theme/tokens';

export default function PostUpdate() {
  const post = useApp((s) => s.postAnnouncement);
  const profile = useApp((s) => s.profile);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pinned, setPinned] = useState(false);
  const author = profile.role === 'advisor' ? 'Advisor' : profile.officerTitle || 'Officer';

  return (
    <Screen back eyebrow="Officer tools" title="Post update">
      <View style={{ gap: Space.lg }}>
        <Field label="Headline" value={title} onChangeText={setTitle} placeholder="Regionals registration closes Friday" />
        <Field label="Message" value={body} onChangeText={setBody} placeholder="What members need to know…" multiline />
        <Pressable onPress={() => (haptic.tap(), setPinned(!pinned))} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Icon name={pinned ? 'checkbox' : 'square-outline'} color={pinned ? Colors.goldText : Colors.textDim} />
          <T v="bodyStrong">Pin to the top</T>
        </Pressable>
        <T v="small">Posting as {author}. Never include personal phone numbers or emails — keep contact role-based.</T>
        <Button
          label="Publish"
          icon="megaphone"
          disabled={!title.trim() || !body.trim()}
          onPress={() => {
            post({ title: title.trim(), body: body.trim(), author, pinned });
            haptic.success();
            router.back();
          }}
        />
      </View>
    </Screen>
  );
}
