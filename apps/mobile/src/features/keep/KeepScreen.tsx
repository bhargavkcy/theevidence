/**
 * Keep a moment, natively: pick a space, write a few words, add photos, keep it. No streaks,
 * no counts, no "you haven't posted in a while" — keeping something is always enough.
 */

import { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { SECTION_LIST, SECTION_META, type SectionId } from '@evidence/core';
import { useWebShell } from '@/features/web-shell/WebShellProvider';
import { useAppearance } from '@/theme/AppearanceProvider';
import { Button, Field, Label, Notice, Screen, Title } from '@/ui';
import { FONT, RADIUS, SIZE, SPACE, TOUCH } from '@/ui/tokens';
import { buildPost, hasContent } from './build-post';
import { newId, prepareImage, type PreparedImage } from './prepare-image';
import { saveMoment } from './save-moment';

const MAX_PHOTOS = 10;

type Status =
  | { kind: 'idle' }
  | { kind: 'preparing' }
  | { kind: 'saving' }
  | { kind: 'kept' }
  | { kind: 'error'; message: string };

export function KeepScreen() {
  const { palette } = useAppearance();
  const shell = useWebShell();
  const [section, setSection] = useState<SectionId>('joys');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [photos, setPhotos] = useState<PreparedImage[]>([]);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const busy = status.kind === 'preparing' || status.kind === 'saving';

  const addPhotos = useCallback(async () => {
    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) return;
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: room,
      quality: 1,
      exif: false,
    });
    if (picked.canceled) return;
    setStatus({ kind: 'preparing' });
    try {
      // One at a time: decoding several full-size photos at once can run a phone out of memory.
      const prepared: PreparedImage[] = [];
      for (const asset of picked.assets.slice(0, room)) prepared.push(await prepareImage(asset));
      setPhotos((current) => [...current, ...prepared].slice(0, MAX_PHOTOS));
      setStatus({ kind: 'idle' });
    } catch {
      setStatus({ kind: 'error', message: 'One of those photos couldn’t be opened. Try another?' });
    }
  }, [photos.length]);

  const removePhoto = useCallback((id: string) => {
    setPhotos((current) => current.filter((p) => p.ref.id !== id));
  }, []);

  const keep = useCallback(async () => {
    const built = buildPost(
      { section, title, body, images: photos.map((p) => p.ref) },
      newId(),
      new Date(),
    );
    if (!built.ok) {
      setStatus({ kind: 'error', message: built.message });
      return;
    }
    setStatus({ kind: 'saving' });
    const saved = await saveMoment(built.post, photos);
    if (!saved.ok) {
      // The draft stays exactly as it was, so trying again costs nothing.
      setStatus({ kind: 'error', message: saved.message });
      return;
    }
    shell.send({ type: 'REFRESH_CONTENT', payload: {} });
    setTitle('');
    setBody('');
    setPhotos([]);
    setStatus({ kind: 'kept' });
    router.navigate('/');
  }, [section, title, body, photos, shell]);

  const meta = SECTION_META[section];

  return (
    <Screen>
      <Title>Keep something</Title>

      <View>
        <Label>Where does it belong?</Label>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {SECTION_LIST.map((s) => {
            const on = s.id === section;
            return (
              <Pressable
                key={s.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={s.name}
                onPress={() => setSection(s.id)}
                style={[
                  styles.chip,
                  {
                    borderColor: on ? palette.ink : palette.line2,
                    backgroundColor: on ? palette.bg : 'transparent',
                  },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: s.color }]} />
                <Text style={[styles.chipText, { color: on ? palette.ink : palette.ink2 }]}>
                  {s.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <Field
        label="Title (optional)"
        value={title}
        onChangeText={setTitle}
        maxLength={500}
        returnKeyType="next"
      />
      <Field
        label="In your own words"
        placeholder={meta.prompt}
        value={body}
        onChangeText={setBody}
        maxLength={20_000}
        multiline
      />

      <View style={styles.photos}>
        {photos.map((p) => (
          <Pressable
            key={p.ref.id}
            accessibilityRole="button"
            accessibilityLabel="Remove this photo"
            onPress={() => removePhoto(p.ref.id)}
            style={styles.photo}
          >
            <Image
              source={{ uri: p.thumbUri }}
              style={[styles.photoImage, { backgroundColor: palette.bgSunk }]}
            />
            <Text
              style={[
                styles.remove,
                { color: palette.onPrimary, backgroundColor: palette.primary },
              ]}
            >
              ×
            </Text>
          </Pressable>
        ))}
      </View>
      {photos.length < MAX_PHOTOS && (
        <Button
          tone="quiet"
          label={photos.length ? 'Add more photos' : 'Add photos'}
          onPress={addPhotos}
          busy={status.kind === 'preparing'}
          disabled={busy}
        />
      )}

      <Button
        label="Keep it"
        onPress={keep}
        busy={status.kind === 'saving'}
        disabled={busy || !hasContent({ section, title, body, images: photos.map((p) => p.ref) })}
      />

      {status.kind === 'error' && <Notice tone="error" text={status.message} />}
      {status.kind === 'kept' && <Notice text="Kept. It’s safe in your evidence." />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { gap: SPACE.sm, paddingVertical: SPACE.sm },
  chip: {
    minHeight: TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  chipText: { fontFamily: FONT.ui, fontSize: SIZE.sm },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  photo: { width: 88, height: 88 },
  photoImage: { width: '100%', height: '100%', borderRadius: RADIUS.sm },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: 'center',
    lineHeight: 22,
    overflow: 'hidden',
    fontSize: SIZE.base,
  },
});
