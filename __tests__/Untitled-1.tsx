// @ts-nocheck — scratch files live outside a project, so React types can't resolve; the preview works regardless. Delete this line once you move the code into a real project.
import { useState } from 'react';

interface GreetingProps {
    name: string;
}

function Greeting({ name }: GreetingProps) {
    return <h1>Hello, {name}!</h1>
}

export default function Scratch() {
    const [count, setCount] = useState<number>(0);

    return (
        <div style={{ fontFamily: 'system-ui', textAlign: 'center', marginTop: '3rem' }}>
            <Greeting name="ReactCanvas" />
            <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>
            <p>Edit this file — the preview updates as you type. No need to save.</p>
        </div>
    );
}
