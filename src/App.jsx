import { useState } from 'react';
import './App.css';
import '@fortawesome/fontawesome-free/css/all.min.css';

function Square({ value, onSquareClick, isWinning }) {
  return (
    <button
      className={`square ${isWinning ? 'winning' : ''}`}
      onClick={onSquareClick}
    >
      {value && (
        <i
          className={`fa-solid ${
            value === 'X' ? 'fa-xmark x-icon' : 'fa-circle o-icon'
          }`}
        ></i>
      )}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    const result = calculateWinner(squares);
    if (result || squares[i]) return;

    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    onPlay(nextSquares);
  }

  const result = calculateWinner(squares);
  const winner = result?.winner;
  const winningLine = result?.line;

  const isDraw = !winner && squares.every(Boolean);

  let statusClass = 'status';
  let statusText = (
    <>
      <i className="fa-solid fa-hourglass-half"></i> Turn:{' '}
      {xIsNext ? 'X' : 'O'}
    </>
  );

  if (winner) {
    statusClass += ' winner';
    statusText = (
      <>
        <i className="fa-solid fa-trophy"></i> Winner: {winner}
      </>
    );
  } else if (isDraw) {
    statusClass += ' draw';
    statusText = (
      <>
        <i className="fa-solid fa-handshake"></i> Draw!
      </>
    );
  } else {
    statusClass += ' turn';
  }

  function renderSquare(i) {
    return (
      <Square
        value={squares[i]}
        isWinning={winningLine?.includes(i)}
        onSquareClick={() => handleClick(i)}
      />
    );
  }

  return (
    <>
      <div className={statusClass}>{statusText}</div>

      <div className="board">
        {[0,1,2,3,4,5,6,7,8].map(i => renderSquare(i))}
      </div>
    </>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);

  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [
      ...history.slice(0, currentMove + 1),
      nextSquares,
    ];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(move) {
    setCurrentMove(move);
  }

  function resetGame() {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
  }

  const moves = history.map((squares, move) => {
    let description;

    if (move > 0) {
      const prev = history[move - 1];
      const index = squares.findIndex((val, i) => val !== prev[i]);
      const row = Math.floor(index / 3);
      const col = index % 3;

      description = (
        <>
          <i className="fa-solid fa-location-dot"></i> Move #{move} ({row},{' '}
          {col})
        </>
      );
    } else {
      description = (
        <>
          <i className="fa-solid fa-flag"></i> Game start
        </>
      );
    }

    return (
      <li key={move}>
        <button
          className={move === currentMove ? 'active' : ''}
          onClick={() => jumpTo(move)}
        >
          {description}
        </button>
      </li>
    );
  });

  return (
    <div className="game">
      <h1 className="title">
        <i className="fa-solid fa-gamepad"></i> Tic Tac Toe
      </h1>

      <div className="game-container">
        <div className="game-board">
          <Board
            xIsNext={xIsNext}
            squares={currentSquares}
            onPlay={handlePlay}
          />
        </div>

        <div className="game-info">
          <button className="reset-btn" onClick={resetGame}>
            <i className="fa-solid fa-rotate"></i> Restart Game
          </button>
          <ol>{moves}</ol>
        </div>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6],
  ];

  for (let [a,b,c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a,b,c] };
    }
  }
  return null;
}