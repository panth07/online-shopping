import React from 'react';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';
import { CategoryCard } from '../ui/CategoryCard';
import { CategoryItem, ProductCategoryId } from '../../types/store';

interface CategorySectionProps {
  categories: CategoryItem[];
  onSelectCategory: (id: ProductCategoryId) => void;
}

export const CategorySection: React.FC<CategorySectionProps> = ({
  categories,
  onSelectCategory,
}) => {
  return (
    <section
      id="categories"
      className="scroll-mt-20 py-14 sm:py-18 lg:py-22 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]"
    >
      <Container>
        <SectionHeader
          eyebrow="Product Categories"
          title="Built Around How You Work &amp; Move"
          subtitle="Four specialized product lines engineered to integrate cleanly across your audio, desk, and daily transit setup."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onSelectCategory={onSelectCategory}
            />
          ))}
        </div>
      </Container>
    </section>
  );
};
