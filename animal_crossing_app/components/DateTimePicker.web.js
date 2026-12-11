// @react-native-community/datetimepicker renders nothing on web. This shows the browser's own
// date/time input in a small dialog and reports back like the Android picker:
// onChange({type: 'set'}, date) or onChange({type: 'dismissed'}, undefined).
import React, { Component } from 'react';
import { View, StyleSheet } from 'react-native';
import ButtonComponent from './ButtonComponent';
import colors from '../Colors';

const pad = (n) => String(n).padStart(2, '0');

export default class DateTimePicker extends Component {
  constructor(props) {
    super(props);
    const value = props.value instanceof Date ? props.value : new Date();
    this.state = {
      text: props.mode === 'time'
        ? `${pad(value.getHours())}:${pad(value.getMinutes())}`
        : `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`,
    };
  }

  confirm = () => {
    const base = this.props.value instanceof Date ? new Date(this.props.value) : new Date();
    if (this.props.mode === 'time') {
      const [h, m] = this.state.text.split(':').map(Number);
      if (Number.isNaN(h) || Number.isNaN(m)) return this.cancel();
      base.setHours(h, m, 0, 0);
    } else {
      const [y, mo, d] = this.state.text.split('-').map(Number);
      if (!y || !mo || !d) return this.cancel();
      base.setFullYear(y, mo - 1, d);
    }
    this.props.onChange?.({ type: 'set', nativeEvent: { timestamp: base.getTime() } }, base);
  };

  cancel = () => {
    this.props.onChange?.({ type: 'dismissed', nativeEvent: {} }, undefined);
  };

  render() {
    const dark = global.darkMode;
    return (
      <View style={styles.backdrop}>
        <View style={[styles.dialog, { backgroundColor: colors.background[dark] }]}>
          {React.createElement('input', {
            type: this.props.mode === 'time' ? 'time' : 'date',
            value: this.state.text,
            autoFocus: true,
            onChange: (e) => this.setState({ text: e.target.value }),
            style: {
              fontSize: 22, padding: 10, borderRadius: 8, border: 'none', marginBottom: 10,
              color: colors.textBlack[dark], backgroundColor: colors.white[dark],
            },
          })}
          <ButtonComponent color={colors.okButton[dark]} text={'OK'} onPress={this.confirm} />
          <ButtonComponent color={colors.cancelButton[dark]} text={'Cancel'} onPress={this.cancel} />
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000,
    backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center',
  },
  dialog: { padding: 20, borderRadius: 12, minWidth: 260, alignItems: 'stretch' },
});
