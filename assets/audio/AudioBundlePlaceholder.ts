import { _decorator } from 'cc';

/**
 * 这是一个音频分包的占位脚本。
 * 当 'audio' 文件夹被配置为微信小游戏分包 (Subpackage) 时，微信小游戏底层在加载分包时会强制 require 它的入口脚本。
 * 如果该文件夹内没有任何脚本，构建时就不会生成对应的 index.js，从而导致加载失败。
 * 放置这个占位脚本可以确保 Cocos Creator 正常生成该 Bundle 的 JS 代码，完美解决此报错。
 */
@_decorator.ccclass('AudioBundlePlaceholder')
export class AudioBundlePlaceholder {}
