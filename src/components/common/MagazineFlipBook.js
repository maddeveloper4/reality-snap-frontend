import React from 'react';
import HTMLFlipBook from 'react-pageflip';

const MagazineFlipBook = (props) => {
  return (
    <HTMLFlipBook ref={props.flipBookRef} {...props}>
      {props.children}
    </HTMLFlipBook>
  );
};

export default MagazineFlipBook;
