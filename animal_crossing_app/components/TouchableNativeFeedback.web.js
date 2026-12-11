// react-native-web has no TouchableNativeFeedback (it renders an untappable placeholder),
// so on web it becomes a Pressable that dims while pressed. The Android ripple helpers return null.
import React, { Component } from 'react';
import { Pressable, View } from 'react-native';

export default class TouchableNativeFeedback extends Component {
  static Ripple() { return null; }
  static SelectableBackground() { return null; }
  static SelectableBackgroundBorderless() { return null; }
  static canUseNativeForeground() { return false; }

  render() {
    const { children, background, useForeground, style, ...rest } = this.props;
    const child = React.Children.count(children) === 1 ? React.Children.only(children) : null;
    // Like the native component, take the place of its single View child so layouts stay the same.
    if (child && child.type === View) {
      const { style: childStyle, children: grandChildren, ...childProps } = child.props;
      return (
        <Pressable {...childProps} {...rest} style={({ pressed }) => [childStyle, style, pressed && { opacity: 0.75 }]}>
          {grandChildren}
        </Pressable>
      );
    }
    return (
      <Pressable {...rest} style={({ pressed }) => [style, pressed && { opacity: 0.75 }]}>
        {children}
      </Pressable>
    );
  }
}
