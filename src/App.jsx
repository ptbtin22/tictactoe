import { useState } from 'react'
import './App.css'

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ]
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i]
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] }
    }
  }
  return null
}

function Square({ value, onClick, highlight }) {
  return ( 
    <button className={"square" + (highlight ? ' highlight' : '')} onClick={onClick}>
      {value}
    </button>
  )
}

function Board({ squares, onClick, winningLine }) {
  // render board using two loops (rows and cols)
  const boardRows = []
  for (let row = 0; row < 3; row++) {
    const cols = []
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col
      const highlight = winningLine ? winningLine.includes(idx) : false
      cols.push(
        <Square key={idx} value={squares[idx]} onClick={() => onClick(idx)} highlight={highlight} />
      )
    }
    boardRows.push(
      <div key={row} className="board-row">
        {cols}
      </div>
    )
  }
  return <div>{boardRows}</div>
}

export default function Game() {
  const [history, setHistory] = useState([
    { squares: Array(9).fill(null), location: null }
  ])
  const [stepNumber, setStepNumber] = useState(0)
  const [xIsNext, setXIsNext] = useState(true)
  const [ascending, setAscending] = useState(true)

  const current = history[stepNumber]
  const result = calculateWinner(current.squares)
  const winner = result ? result.winner : null

  function handleClick(i) {
    const h = history.slice(0, stepNumber + 1)
    const current = h[h.length - 1]
    const squares = current.squares.slice()
    if (calculateWinner(squares) || squares[i]) {
      return
    }
    squares[i] = xIsNext ? 'X' : 'O'
    const loc = [Math.floor(i / 3) + 1, (i % 3) + 1] // 1-based (row, col)
    setHistory(h.concat([{ squares: squares, location: loc }]))
    setStepNumber(h.length)
    setXIsNext(!xIsNext)
  }

  function jumpTo(step) {
    setStepNumber(step)
    setXIsNext(step % 2 === 0)
  }

  const moves = history.map((step, move) => {
    const desc = move
      ? `Go to move #${move} ${step.location ? `(${step.location[0]}, ${step.location[1]})` : ''}`
      : 'Go to game start'
    const isCurrent = move === stepNumber
    return {
      move,
      desc,
      isCurrent
    }
  })

  const sortedMoves = ascending ? moves : moves.slice().reverse()

  let status
  if (winner) {
    status = 'Winner: ' + winner
  } else if (stepNumber === 9) {
    status = "It's a draw"
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O')
  }

  return (
    <div className="game">
      <div className="game-board">
        <Board squares={current.squares} onClick={(i) => handleClick(i)} winningLine={result ? result.line : null} />
      </div>
      <div className="game-info">
        <div>{status}</div>
        <button className="toggle" onClick={() => setAscending(!ascending)}>
          {ascending ? 'Sort desc' : 'Sort asc'}
        </button>
        <ol>
          {sortedMoves.map(({ move, desc, isCurrent }) => (
            <li key={move}>
              {isCurrent ? (
                <span>You are at move #{move}</span>
              ) : (
                <button onClick={() => jumpTo(move)}>{desc}</button>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

