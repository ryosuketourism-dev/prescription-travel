// src/MainComponent.jsx

import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase';

function MainComponent() {
  const [spots, setSpots] = useState([]);

  useEffect(() => {
    const fetchSpots = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'spots'));
        const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setSpots(data);
      } catch (error) {
        console.error('データの取得に失敗しました:', error);
      }
    };

    fetchSpots();
  }, []);

  return (
    <div>
      <h1>観光スポット一覧</h1>
      {spots.map(spot => (
        <div key={spot.id} style={{ border: '1px solid #ccc', margin: '10px', padding: '10px' }}>
          <h2>{spot.name}</h2>
          <p><strong>エリア：</strong>{spot.area}</p>
          <p><strong>カテゴリ：</strong>{spot.category}</p>
          <p><strong>予算：</strong>{spot.budget}円</p>
          <p><strong>所要時間：</strong>{spot.duration}分</p>
          <p><strong>営業時間：</strong>{spot.openHours}</p>
          <p><strong>URL：</strong><a href={spot.url} target="_blank" rel="noopener noreferrer">{spot.url}</a></p>
          <img
            src={spot.image}
            alt={spot.name}
            style={{ width: '300px', height: 'auto', marginTop: '10px' }}
          />
        </div>
      ))}
    </div>
  );
}

export default MainComponent;