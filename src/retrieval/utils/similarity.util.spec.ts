import { cosineSimilarity, filterAndRerank } from './similarity.util';
import { RetrievalResult } from '../interfaces/retrieval-result.interface';

describe('similarity.util', () => {
  describe('cosineSimilarity', () => {
    it('should return 1.0 for identical vectors', () => {
      const vec = [1, 2, 3];
      expect(cosineSimilarity(vec, vec)).toBeCloseTo(1.0, 5);
    });

    it('should return 0 for orthogonal vectors', () => {
      expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0.0, 5);
    });

    it('should return 0 when inputs are invalid or empty', () => {
      expect(cosineSimilarity([], [1, 2])).toBe(0);
      expect(cosineSimilarity([1, 2], [1])).toBe(0);
      expect(cosineSimilarity([0, 0], [0, 0])).toBe(0);
    });
  });

  describe('filterAndRerank', () => {
    const sampleResults: RetrievalResult[] = [
      { chunkId: '1', documentId: 'doc-A', content: 'c1', similarity: 0.6, metadata: { state: 'Lagos' } },
      { chunkId: '2', documentId: 'doc-B', content: 'c2', similarity: 0.95, metadata: { state: 'Abuja' } },
      { chunkId: '3', documentId: 'doc-A', content: 'c3', similarity: 0.8, metadata: { state: 'Lagos' } },
    ];

    it('should sort results by similarity descending', () => {
      const res = filterAndRerank(sampleResults);
      expect(res.map((r) => r.chunkId)).toEqual(['2', '3', '1']);
    });

    it('should filter by similarity threshold', () => {
      const res = filterAndRerank(sampleResults, { threshold: 0.7 });
      expect(res.length).toBe(2);
      expect(res.map((r) => r.chunkId)).toEqual(['2', '3']);
    });

    it('should filter by documentIds', () => {
      const res = filterAndRerank(sampleResults, { documentIds: ['doc-A'] });
      expect(res.length).toBe(2);
      expect(res.map((r) => r.chunkId)).toEqual(['3', '1']);
    });

    it('should filter by metadata', () => {
      const res = filterAndRerank(sampleResults, { metadata: { state: 'Lagos' } });
      expect(res.length).toBe(2);
      expect(res.map((r) => r.chunkId)).toEqual(['3', '1']);
    });

    it('should limit output by topK', () => {
      const res = filterAndRerank(sampleResults, { topK: 1 });
      expect(res.length).toBe(1);
      expect(res[0].chunkId).toBe('2');
    });
  });
});
