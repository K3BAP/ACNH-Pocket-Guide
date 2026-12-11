// Web stand-in for lottie-react-native (v5 has no web support), built on lottie-web.
// Supports the props this app uses: source, autoPlay, loop, speed, progress (number or Animated.Value), style.
import React, { Component } from 'react';
import { View, StyleSheet } from 'react-native';
import lottie from 'lottie-web/build/player/lottie_light';

export default class LottieView extends Component {
  container = null;
  anim = null;
  progressListener = null;

  componentDidMount() {
    this.load();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.source !== this.props.source) {
      this.destroy();
      this.load();
    } else if (prevProps.progress !== this.props.progress) {
      this.watchProgress(prevProps.progress);
    }
    if (this.anim && prevProps.speed !== this.props.speed) this.anim.setSpeed(this.props.speed ?? 1);
  }

  componentWillUnmount() {
    this.destroy();
  }

  load() {
    if (!this.container || !this.props.source) return;
    const { source, loop, autoPlay, speed, resizeMode } = this.props;
    this.anim = lottie.loadAnimation({
      container: this.container,
      renderer: 'svg',
      loop: !!loop,
      autoplay: !!autoPlay && this.props.progress === undefined,
      animationData: source,
      rendererSettings: {
        preserveAspectRatio: resizeMode === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet',
      },
    });
    this.anim.setSpeed(speed ?? 1);
    this.anim.addEventListener('DOMLoaded', () => this.watchProgress());
    this.anim.addEventListener('complete', () => this.props.onAnimationFinish?.(false));
  }

  watchProgress(prev) {
    if (prev && typeof prev.removeListener === 'function' && this.progressListener) {
      prev.removeListener(this.progressListener);
      this.progressListener = null;
    }
    const { progress } = this.props;
    if (progress === undefined || !this.anim) return;
    if (typeof progress === 'number') {
      this.seek(progress);
    } else if (typeof progress.addListener === 'function') {
      this.seek(progress.__getValue ? progress.__getValue() : 0);
      this.progressListener = progress.addListener(({ value }) => this.seek(value));
    }
  }

  seek(fraction) {
    if (!this.anim) return;
    const frames = Math.max(this.anim.totalFrames - 1, 0);
    this.anim.goToAndStop(Math.min(Math.max(fraction, 0), 1) * frames, true);
  }

  destroy() {
    const { progress } = this.props;
    if (this.progressListener && progress && typeof progress.removeListener === 'function') {
      progress.removeListener(this.progressListener);
    }
    this.progressListener = null;
    this.anim?.destroy();
    this.anim = null;
  }

  // Imperative API used via refs on native.
  play = (from, to) => {
    if (!this.anim) return;
    if (from !== undefined && to !== undefined) this.anim.playSegments([from, to], true);
    else this.anim.play();
  };
  pause = () => this.anim?.pause();
  resume = () => this.anim?.play();
  reset = () => this.anim?.goToAndStop(0, true);

  render() {
    return (
      <View style={this.props.style} pointerEvents="none">
        <View style={StyleSheet.absoluteFill} ref={(r) => { this.container = r; }} />
      </View>
    );
  }
}
