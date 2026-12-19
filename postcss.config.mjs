import autoprefixer from 'autoprefixer';
import cssnano from 'cssnano';

export default {
  plugins: [
    autoprefixer({
      overrideBrowserslist: ['last 5 versions', 'ie > 10', 'ios > 7', 'android > 3']
    }),
    cssnano()
  ]
};
