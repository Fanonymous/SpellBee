import { _decorator } from 'cc';

/**
 * 这是一个图片分包的占位脚本。
 * 当 'images' 文件夹被配置为微信小游戏分包 (Subpackage) 时，微信小游戏底层在加载分包时会强制 require 它的入口脚本。
 * 放置这个占位脚本可以确保 Cocos Creator 正常生成该 Bundle 的 JS 代码，完美解决加载时的 'index.js is not defined' 报错。
 */
@_decorator.ccclass('ImagesBundlePlaceholder')
export class ImagesBundlePlaceholder {}
