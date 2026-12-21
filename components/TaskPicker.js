import { useState } from 'react';
import Link from 'next/link';
import CodeBlock from './CodeBlock';
import { examples } from '../lib/examples';

export default function TaskPicker() {
  const [task, setTask] = useState(examples[1]);
  return (
    <section className="section workflow" id="example">
      <div className="container workflow__grid">
        <div className="workflow__copy">
          <p className="section__ch mono">Common tasks</p>
          <h2 className="section__title">What do you want to <em>try?</em></h2>
          <p className="section__lede">Pick a task for one receiver. These examples stay local. Stop the current reader before using the same radio.</p>
          <Link className="btn btn--primary" href="/docs/examples">All examples &rarr;</Link>{' '}
          <Link className="btn btn--ghost" href="/docs/migrate">Convert a command</Link>
        </div>
        <div className="task-picker">
          <div className="converter__choices" role="group" aria-label="Choose a receiver task">
            {examples.map(item => (
              <button type="button" key={item.id} aria-pressed={item === task} onClick={() => setTask(item)}>{item.label}</button>
            ))}
          </div>
          <div aria-live="polite">
            <h3>{task.title}</h3>
            <p>{task.before}</p>
            <CodeBlock key={task.id} code={task.code} />
            <p>{task.after}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
