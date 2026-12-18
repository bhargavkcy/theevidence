/**
 * Post a memory, natively: write a few words, add photos if she likes, pick a space if she
 * likes, Post. Text, then Post, always works with nothing else answered. No streaks, no
 * counts, no "you haven't posted in a while".
 */

import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { DEFAULT_SPACES, PHOTO_TOO_BIG, type Space } from '@evidence/core';
import { api } from '@/lib/api';
import { useWebShell } from '@/features/web-shell/WebShellProvider';
import { useAppearance } from '@/theme/AppearanceProvider';
import { Button, Field, Label, Notice, Screen, Title } from '@/ui';
import { FONT, RADIUS, SIZE, SPACE, TOUCH } from '@/ui/tokens';
import { buildMemory, hasContent } from './build-memory';
import { newId, prepareImage, type PreparedImage } from './prepare-image';
import { saveMemory } from './save-memory';

const MAX_PHOTOS = 10;

type Status =
  | { kind: 'idle' }
  | { kind: 'preparing' }
  | { kind: 'saving' }
  | { kind: 'posted' }
  | { kind: 'error'; message: string };

export function PostScreen() {
  const { palette } = useAppearance();
  const shell = useWebShell();
  const [spaces, setSpaces] = useState<readonly Space[]>(DEFAULT_SPACES);
  const [spaceId, setSpaceId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState<PreparedImage[]>([]);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  // An account with no stored spaces sees the starting four.
  useEffect(() => {
    let live = true;
    void api.spaces.list().then((result) => {
      if (live && result.ok && result.data.length > 0) {
        setSpaces([...result.data].sort((a, b) => a.order - b.order));
      }
    });
    return () => {
      live = false;
    };
  }, []);

  const busy = status.kind === 'preparing' || status.kind === 'saving';
  const draft = { spaceId, text, photos: photos.map((p) => p.photo) };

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
      let tooBig = false;
      for (const asset of picked.assets.slice(0, room)) {
        const image = await prepareImage(asset);
        if (image) prepared.push(image);
        else tooBig = true;
      }
      setPhotos((current) => [...current, ...prepared].slice(0, MAX_PHOTOS));
      setStatus(tooBig ? { kind: 'error', message: PHOTO_TOO_BIG } : { kind: 'idle' });
    } catch {
      setStatus({ kind: 'error', message: 'One of those photos couldn’t be opened. Try another?' });
    }
  }, [photos.length]);

  const removePhoto = useCallback((id: string) => {
    setPhotos((current) => current.filter((p) => p.photo.id !== id));
  }, []);

  const post = useCallback(async () => {
    const built = buildMemory(
      { spaceId, text, photos: photos.map((p) => p.photo) },
      newId(),
      new Date(),
    );
    if (!built.ok) {
      setStatus({ kind: 'error', message: built.message });
      return;
    }
    setStatus({ kind: 'saving' });
    const saved = await saveMemory(built.memory, photos);
    if (!saved.ok) {
      // The draft stays exactly as it was, so trying again costs nothing.
      setStatus({ kind: 'error', message: saved.message });
      return;
    }
    shell.send({ type: 'REFRESH_CONTENT', payload: {} });
    setText('');
    setPhotos([]);
    setSpaceId(null);
    setStatus({ kind: 'posted' });
    router.navigate('/');
  }, [spaceId, text, photos, shell]);

  return (
    <Screen>
      <Title>What’s worth keeping today?</Title>

      <Field
        label="In your own words"
        placeholder="Something someone said, something you did, someone who matters"
        value={text}
        onChangeText={setText}
        maxLength={20_000}
        multiline
      />

      <View style={styles.photos}>
        {photos.map((p) => (
          <Pressable
            key={p.photo.id}
            accessibilityRole="button"
            accessibilityLabel="Remove this photo"
            onPress={() => removePhoto(p.photo.id)}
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

      <View>
        <Label>Space (optional)</Label>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {spaces.map((s) => {
            const on = s.id === spaceId;
            return (
              <Pressable
                key={s.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={s.name}
                onPress={() => setSpaceId(on ? null : s.id)}
                style={[
                  styles.chip,
                  {
                    borderColor: on ? palette.ink : palette.line2,
                    backgroundColor: on ? palette.bg : 'transparent',
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: on ? palette.ink : palette.ink2 }]}>
                  {s.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <Button
        label="Post"
        onPress={post}
        busy={status.kind === 'saving'}
        disabled={busy || !hasContent(draft)}
      />

      {status.kind === 'error' && <Notice tone="error" text={status.message} />}
      {status.kind === 'posted' && <Notice text="Posted. It’s safe in your account." />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { gap: SPACE.sm, paddingVertical: SPACE.sm },
  chip: {
    minHeight: TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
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
