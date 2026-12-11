// Cloud backup needs the original developer's private Firebase project (firebaseConfig.js is not
// in the repo), so the web version only offers file and clipboard backups.
import React from 'react';
import { View } from 'react-native';
import TextFont from './TextFont';
import colors from '../Colors';

export async function autoBackup() {
  return ['Cloud backup is not available in the web version.', true];
}

export default function FirebaseBackup() {
  return (
    <View style={{ marginHorizontal: 20, padding: 15, borderRadius: 10, backgroundColor: colors.white[global.darkMode] }}>
      <TextFont style={{ fontSize: 14, color: colors.textBlack[global.darkMode] }}>
        Cloud backup is not available in the web version. Use the "All Data" buttons at the bottom of this page to save a backup file and to restore one.
      </TextFont>
    </View>
  );
}
