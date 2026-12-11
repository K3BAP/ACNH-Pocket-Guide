// react-native-webview has no web support, and most of these sites refuse to be embedded,
// so on web the page offers to open the site in a new browser tab instead.
import React, { Component } from 'react';
import { View, Linking } from 'react-native';
import TextFont from './TextFont';
import ButtonComponent from './ButtonComponent';
import colors from '../Colors';

export class WebView extends Component {
  componentDidMount() {
    this.props.onLoadEnd?.();
    this.props.onLoad?.();
  }

  url() {
    return this.props.source && this.props.source.uri;
  }

  // Navigation methods the pages call on native.
  goBack = () => {};
  goForward = () => {};
  reload = () => {};
  stopLoading = () => {};
  injectJavaScript = () => {};

  render() {
    const url = this.url();
    let host = url;
    try { host = new URL(url).host; } catch (e) {}
    return (
      <View style={[{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }, this.props.containerStyle]}>
        <TextFont bold={true} style={{ fontSize: 18, textAlign: 'center', marginBottom: 10, color: colors.textBlack[global.darkMode] }}>
          {host}
        </TextFont>
        <TextFont style={{ fontSize: 14, textAlign: 'center', marginBottom: 20, color: colors.textBlack[global.darkMode] }}>
          This page opens in your browser.
        </TextFont>
        <ButtonComponent color={colors.okButton[global.darkMode]} text={'Open website'} onPress={() => url && Linking.openURL(url)} />
      </View>
    );
  }
}

export default WebView;
